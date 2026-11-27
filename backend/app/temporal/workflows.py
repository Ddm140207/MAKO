from __future__ import annotations
from datetime import timedelta
from temporalio import workflow
from temporalio.common import RetryPolicy

with workflow.unsafe.imports_passed_through():
    from app.temporal.activities import decompose_activity, execute_task_activity, complete_operation_activity


@workflow.defn
class OperationWorkflow:
    @workflow.run
    async def run(self, workspace_id: str, objective: str, operation_id: str) -> dict:
        task_ids = await workflow.execute_activity(
            decompose_activity,
            args=[workspace_id, objective, operation_id],
            start_to_close_timeout=timedelta(minutes=5),
            retry_policy=RetryPolicy(maximum_attempts=3),
        )
        # execute tasks respecting dependencies is handled by sequential list here;
        # dependency-aware parallel execution can be orchestrated by querying task deps.
        for tid in task_ids:
            await workflow.execute_activity(
                execute_task_activity,
                args=[tid],
                start_to_close_timeout=timedelta(minutes=10),
                retry_policy=RetryPolicy(maximum_attempts=3),
            )
        await workflow.execute_activity(
            complete_operation_activity,
            args=[operation_id],
            start_to_close_timeout=timedelta(minutes=1),
        )
        return {"operation_id": operation_id, "tasks": task_ids}