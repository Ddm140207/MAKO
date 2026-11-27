from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.db.session import get_db
from app.core.deps import get_token_payload
from app.models.notifications import AuditEvent
from sqlalchemy import select

router = APIRouter(prefix="/audit", tags=["audit"])


@router.get("")
async def list_audit(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(AuditEvent).where(AuditEvent.workspace_id == UUID(ws)).order_by(AuditEvent.created_at.desc()))
    return [{"id": str(a.id), "actor": a.actor, "action": a.action, "target": a.target, "payload": a.payload, "created_at": a.created_at.isoformat()} for a in res.scalars().all()]