from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.notifications import Notification
from sqlalchemy import select

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def list_notifications(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    res = await db.execute(select(Notification).where(Notification.workspace_id == ws).order_by(Notification.created_at.desc()))
    return [{"id": str(n.id), "kind": n.kind, "title": n.title, "body": n.body, "read": n.read, "created_at": n.created_at.isoformat()} for n in res.scalars().all()]


@router.get("/{notification_id}")
async def get_notification(notification_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = ws_uuid(payload)
    n = await owned(db, Notification, notification_id, ws)
    return {"id": str(n.id), "kind": n.kind, "title": n.title, "body": n.body, "read": n.read, "created_at": n.created_at.isoformat()}


@router.post("/{notification_id}/read")
async def mark_read(notification_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    ws = ws_uuid(payload)
    n = await owned(db, Notification, notification_id, ws)
    n.read = True
    await db.commit()
    return {"id": str(n.id), "read": n.read}