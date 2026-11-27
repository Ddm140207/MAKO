from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.procurement import Supplier
from sqlalchemy import select

router = APIRouter(prefix="/suppliers", tags=["suppliers"])


@router.get("")
async def list_suppliers(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    res = await db.execute(select(Supplier).where(Supplier.workspace_id == ws))
    return [{"id": str(s.id), "name": s.name, "website": s.website, "country": s.country, "verified": s.verified, "notes": s.notes} for s in res.scalars().all()]


class SupplierCreate(BaseModel):
    name: str
    website: str | None = None
    country: str | None = None
    contact_email: str | None = None
    source: str | None = None


@router.post("")
async def create_supplier(req: SupplierCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    s = Supplier(workspace_id=ws, name=req.name, website=req.website, country=req.country, contact_email=req.contact_email, source=req.source)
    db.add(s)
    await db.commit()
    await db.refresh(s)
    return {"id": str(s.id)}


@router.get("/{supplier_id}")
async def get_supplier(supplier_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    s = await owned(db, Supplier, supplier_id, ws)
    return {"id": str(s.id), "name": s.name, "website": s.website, "country": s.country, "verified": s.verified, "notes": s.notes, "contact_email": s.contact_email, "source": s.source}


class SupplierQualify(BaseModel):
    verified: bool = True
    notes: str | None = None


@router.patch("/{supplier_id}/qualify")
async def qualify_supplier(supplier_id: UUID, req: SupplierQualify, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    s = await owned(db, Supplier, supplier_id, ws)
    s.verified = req.verified
    if req.notes is not None:
        s.notes = req.notes
    await db.commit()
    await db.refresh(s)
    return {"id": str(s.id), "verified": s.verified}