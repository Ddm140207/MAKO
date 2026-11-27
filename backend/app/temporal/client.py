from __future__ import annotations
from typing import Any
from app.core.config import get_settings


async def start_operation_workflow(workspace_id: str, objective: str, operation_id: str) -> Any:
    settings = get_settings()
    try:
        from temporalio.client import Client
        client = await Client.connect(settings.TEMPORAL_HOST, namespace=settings.TEMPORAL_NAMESPACE)
        handle = await client.start_workflow(
            "OperationWorkflow",
            args=[workspace_id, objective, operation_id],
            id=f"operation-{operation_id}",
            task_queue="mako",
        )
        return {"workflow_id": handle.id, "run_id": handle.run_id, "mode": "temporal"}
    except Exception as e:
        return {"error": str(e), "mode": "unavailable"}