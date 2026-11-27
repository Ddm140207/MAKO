from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.models.approvals import Approval
from sqlalchemy import select

router = APIRouter(prefix="/approvals", tags=["approvals"])


@router.get("")
async def list_approvals(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = payload.get("ws_id")
    if not ws:
        return []
    res = await db.execute(select(Approval).where(Approval.workspace_id == UUID(ws)).order_by(Approval.created_at.desc()))
    return [{"id": str(a.id), "task_id": (str(a.task_id) if a.task_id else None), "status": a.status, "reason": a.reason, "created_at": a.created_at.isoformat()} for a in res.scalars().all()]


@router.post("/{approval_id}/approve")
async def approve(approval_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("admin", "owner"))):
    ws = ws_uuid(payload)
    await owned(db, Approval, approval_id, ws)
    ap = await db.get(Approval, approval_id)
    if not ap:
        raise HTTPException(404, "not found")
    ap.status = "approved"
    # update task if present
    if ap.task_id:
        from app.models.tasks import Task, TaskStatus
        task = await db.get(Task, ap.task_id)
        if task:
            task.status = TaskStatus.completed
            task.output_data = {"approval": "approved"}
    await db.commit()
    return {"id": str(ap.id), "status": ap.status}


@router.post("/{approval_id}/reject")
async def reject(approval_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("admin", "owner"))):
    ws = ws_uuid(payload)
    await owned(db, Approval, approval_id, ws)
    ap = await db.get(Approval, approval_id)
    if not ap:
        raise HTTPException(404, "not found")
    ap.status = "rejected"
    if ap.task_id:
        from app.models.tasks import Task, TaskStatus
        task = await db.get(Task, ap.task_id)
        if task:
            task.status = TaskStatus.cancelled
    await db.commit()
    return {"id": str(ap.id), "status": ap.status}