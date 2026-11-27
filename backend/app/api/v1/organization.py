from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.models.organization_settings import OrganizationSettings
from sqlalchemy import select

router = APIRouter(prefix="/organization", tags=["organization"])


class SettingsUpdate(BaseModel):
    settings: dict


@router.get("/settings")
async def get_settings(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    res = await db.execute(select(OrganizationSettings).where(OrganizationSettings.organization_id == UUID(org_id)))
    s = res.scalar_one_or_none()
    return {"settings": (s.settings if s else {})}


@router.put("/settings")
async def update_settings(req: SettingsUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    oid = UUID(org_id)
    res = await db.execute(select(OrganizationSettings).where(OrganizationSettings.organization_id == oid))
    s = res.scalar_one_or_none()
    if not s:
        s = OrganizationSettings(organization_id=oid, settings=req.settings)
        db.add(s)
    else:
        s.settings = req.settings
    await db.commit()
    await db.refresh(s)
    return {"settings": s.settings}