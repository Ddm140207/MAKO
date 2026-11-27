from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.db.session import get_db
from app.core.deps import get_token_payload, require_roles
from app.core.tenant import ws_uuid, owned
from app.services.audit import record_audit
from app.services.notifications import notify
from app.schemas.tasks import TaskCreate, TaskOut, TaskStatusUpdate
from app.domains.tasks.engine import TaskEngine
from app.models.tasks import TaskStatus

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _workspace_id(payload: dict) -> UUID:
    ws = payload.get("ws_id")
    if not ws:
        raise HTTPException(400, "No workspace in token")
    return UUID(ws)


@router.post("", response_model=TaskOut)
async def create_task(req: TaskCreate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    from app.core.tenant import ws_uuid
    if req.workspace_id != ws_uuid(payload):
        raise HTTPException(403, "workspace mismatch")
    engine = TaskEngine(db)
    task = await engine.create_task(req)
    return task


@router.get("", response_model=list[TaskOut])
async def list_tasks(db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    ws = _workspace_id(payload)
    engine = TaskEngine(db)
    return await engine.list_by_workspace(ws)


@router.get("/{task_id}", response_model=TaskOut)
async def get_task(task_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload)):
    from app.core.tenant import ws_uuid, owned
    from app.models.tasks import Task
    ws = ws_uuid(payload)
    await owned(db, Task, task_id, ws)
    engine = TaskEngine(db)
    task = await engine.get(task_id)
    if not task:
        raise HTTPException(404, "not found")
    return task


@router.patch("/{task_id}/status", response_model=TaskOut)
async def update_status(task_id: UUID, req: TaskStatusUpdate, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    from app.core.tenant import ws_uuid, owned
    from app.models.tasks import Task
    ws = ws_uuid(payload)
    await owned(db, Task, task_id, ws)
    engine = TaskEngine(db)
    task = await engine.update_status(task_id, req.status, output_data=req.output_data, error=req.error)
    if not task:
        raise HTTPException(404, "not found")
    return task


@router.post("/{task_id}/retry")
async def retry_task(task_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    from app.models.tasks import Task, TaskStatus
    from app.domains.agents.runtime import AgentRuntime
    ws = ws_uuid(payload)
    await owned(db, Task, task_id, ws)
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(404, "not found")
    if task.status not in (TaskStatus.failed, TaskStatus.cancelled):
        raise HTTPException(400, "task is not retryable")
    task.status = TaskStatus.pending
    task.retry_count = (task.retry_count or 0) + 1
    task.error = None
    await db.commit()
    await db.refresh(task)
    runtime = AgentRuntime(db)
    result = await runtime.execute_task(task.id, permissions=task.tool_permissions)
    await db.refresh(task)
    await record_audit(db, ws, payload.get("sub", "system"), "task.retried", str(task.id), {"retry_count": task.retry_count})
    await notify(db, ws, "task", "Task retried", task.title)
    return {"id": str(task.id), "status": task.status.value, "retry_count": task.retry_count, "result": result}


@router.post("/{task_id}/cancel")
async def cancel_task(task_id: UUID, db: AsyncSession = Depends(get_db), payload=Depends(get_token_payload), _=Depends(require_roles("member", "admin", "owner"))):
    from app.models.tasks import Task, TaskStatus
    ws = ws_uuid(payload)
    await owned(db, Task, task_id, ws)
    task = await db.get(Task, task_id)
    if not task:
        raise HTTPException(404, "not found")
    if task.status not in (TaskStatus.completed, TaskStatus.cancelled):
        task.status = TaskStatus.cancelled
        await db.commit()
        await db.refresh(task)
        await record_audit(db, ws, payload.get("sub", "system"), "task.cancelled", str(task.id), {})
        await notify(db, ws, "task", "Task cancelled", task.title)
    return {"id": str(task.id), "status": task.status.value}