from __future__ import annotations
import uuid
from temporalio import activity
from app.db.session import SessionLocal
from app.domains.tasks.engine import TaskEngine
from app.domains.agents.runtime import AgentRuntime
from app.core.events import broker


@activity.defn
async def decompose_activity(workspace_id: str, objective: str, operation_id: str | None = None) -> list[str]:
    async with SessionLocal() as db:
        engine = TaskEngine(db)
        tasks = await engine.decompose_objective(uuid.UUID(workspace_id), objective, uuid.UUID(operation_id) if operation_id else None)
        return [str(t.id) for t in tasks]


@activity.defn
async def execute_task_activity(task_id: str) -> dict:
    async with SessionLocal() as db:
        runtime = AgentRuntime(db)
        return await runtime.execute_task(uuid.UUID(task_id))


@activity.defn
async def complete_operation_activity(operation_id: str) -> None:
    from sqlalchemy import select
    from app.models.operations import Operation, OperationStatus
    async with SessionLocal() as db:
        op = await db.get(Operation, uuid.UUID(operation_id))
        if op:
            op.status = OperationStatus.completed
            await db.commit()
            await broker.publish(str(op.workspace_id), "operation.completed", {"operation_id": str(op.id), "status": op.status.value})