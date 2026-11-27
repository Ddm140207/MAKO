from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from pydantic import BaseModel, EmailStr
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles, get_current_user
from app.models.identity import Membership, User, Role, Workspace
from app.models.procurement_extra import Invitation
from app.core.tenant import ws_uuid
from app.services.email import send_email
from sqlalchemy import select
import secrets

router = APIRouter(prefix="/members", tags=["members"])


@router.get("")
async def list_members(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    org_id = payload.get("org_id")
    if not org_id:
        return []
    res = await db.execute(select(Membership).where(Membership.organization_id == UUID(org_id)))
    out = []
    for m in res.scalars().all():
        u = await db.get(User, m.user_id)
        out.append({"user_id": str(m.user_id), "email": (u.email if u else None), "full_name": (u.full_name if u else None), "role": m.role.value})
    return out


class InviteRequest(BaseModel):
    email: EmailStr
    role: str = "member"


@router.post("/invite")
async def invite(req: InviteRequest, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    ws_id = payload.get("ws_id")
    org_id = payload.get("org_id")
    if not ws_id or not org_id:
        raise HTTPException(400, "no workspace")
    inv = Invitation(workspace_id=UUID(ws_id), email=req.email, role=req.role, token=secrets.token_urlsafe(24))
    db.add(inv)
    await db.commit()
    await db.refresh(inv)
    send_email(req.email, "You are invited to MAKO", f"<p>Join your workspace using token: {inv.token}</p>")
    return {"id": str(inv.id), "token": inv.token, "email": inv.email}


@router.get("/invitations")
async def list_invitations(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws_id = payload.get("ws_id")
    if not ws_id:
        return []
    res = await db.execute(select(Invitation).where(Invitation.workspace_id == UUID(ws_id)))
    return [{"id": str(i.id), "email": i.email, "role": i.role, "status": i.status, "token": i.token} for i in res.scalars().all()]


@router.post("/invitations/{token}/accept")
async def accept_invitation(token: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user), payload=Depends(get_token_payload)):
    res = await db.execute(select(Invitation).where(Invitation.token == token))
    inv = res.scalar_one_or_none()
    if not inv or inv.status != "pending":
        raise HTTPException(404, "invitation not found or already used")
    if inv.email != user.email:
        raise HTTPException(403, "invitation email mismatch")
    # find org from workspace
    ws = await db.get(Workspace, inv.workspace_id)
    if not ws:
        raise HTTPException(404, "workspace not found")
    mem = Membership(user_id=user.id, organization_id=ws.organization_id, role=Role(inv.role) if inv.role in Role.__members__ else Role.member)
    db.add(mem)
    inv.status = "accepted"
    await db.commit()
    await db.refresh(mem)
    return {"id": str(mem.id), "organization_id": str(mem.organization_id), "role": mem.role.value}


class RoleUpdate(BaseModel):
    role: str


@router.patch("/{user_id}/role")
async def update_role(user_id: UUID, req: RoleUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    res = await db.execute(select(Membership).where(Membership.organization_id == UUID(org_id), Membership.user_id == user_id))
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(404, "member not found")
    if req.role not in Role.__members__:
        raise HTTPException(400, "invalid role")
    mem.role = Role(req.role)
    await db.commit()
    await db.refresh(mem)
    return {"user_id": str(mem.user_id), "role": mem.role.value}


@router.delete("/{user_id}")
async def remove_member(user_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("owner", "admin"))):
    org_id = payload.get("org_id")
    if not org_id:
        raise HTTPException(400, "no organization")
    res = await db.execute(select(Membership).where(Membership.organization_id == UUID(org_id), Membership.user_id == user_id))
    mem = res.scalar_one_or_none()
    if not mem:
        raise HTTPException(404, "member not found")
    await db.delete(mem)
    await db.commit()
    return {"removed": True}