from __future__ import annotations
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.notifications import Notification
from app.models.identity import Membership, User
from app.services.email import send_email


async def _workspace_owner_email(db: AsyncSession, workspace_id: uuid.UUID) -> str | None:
    from app.models.identity import Workspace
    ws = await db.get(Workspace, workspace_id)
    if not ws:
        return None
    mres = await db.execute(select(Membership).where(Membership.organization_id == ws.organization_id, Membership.role == "owner"))
    mem = mres.scalars().first()
    if not mem:
        return None
    user = await db.get(User, mem.user_id)
    return user.email if user else None


async def notify(db: AsyncSession, workspace_id: uuid.UUID, kind: str, title: str, body: str) -> Notification:
    n = Notification(workspace_id=workspace_id, kind=kind, title=title, body=body)
    db.add(n)
    await db.commit()
    await db.refresh(n)

    # Optional email delivery
    try:
        email = await _workspace_owner_email(db, workspace_id)
        if email:
            send_email(email, title, f"<p>{body}</p>")
    except Exception:
        pass
    return n