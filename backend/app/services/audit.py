from __future__ import annotations
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.notifications import AuditEvent


async def record_audit(db: AsyncSession, workspace_id: uuid.UUID | None, actor: str, action: str, target: str | None = None, payload: dict | None = None):
    ev = AuditEvent(workspace_id=workspace_id, actor=actor, action=action, target=target, payload=payload or {})
    db.add(ev)
    await db.commit()