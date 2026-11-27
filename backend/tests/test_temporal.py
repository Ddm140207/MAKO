import pytest
from temporalio.testing import WorkflowEnvironment
from temporalio.worker import Worker
from app.temporal.workflows import OperationWorkflow
from app.temporal.activities import decompose_activity, execute_task_activity, complete_operation_activity
from app.services.tool_setup import register_tools
from app.db.session import init_db


@pytest.mark.asyncio
async def test_temporal_operation_workflow():
    register_tools()
    await init_db()
    async with await WorkflowEnvironment.start_local() as env:
        async with Worker(env.client, task_queue="mako", workflows=[OperationWorkflow],
                          activities=[decompose_activity, execute_task_activity, complete_operation_activity]):
            import uuid
            from app.db.session import SessionLocal
            from app.models.operations import Operation, OperationStatus
            from app.models.identity import Organization, Workspace, User
            async with SessionLocal() as db:
                # create minimal user/org/workspace
                u = User(email="tw@mako.ai", full_name="TW", hashed_password="x")
                db.add(u)
                await db.flush()
                org = Organization(name="TW", slug="tw")
                db.add(org)
                await db.flush()
                ws = Workspace(organization_id=org.id, name="D", slug="d")
                db.add(ws)
                await db.flush()
                op = Operation(workspace_id=ws.id, title="Obj", objective="Find solar panels", status=OperationStatus.active)
                db.add(op)
                await db.commit()
                await db.refresh(op)
                ws_id = str(ws.id); op_id = str(op.id)
            handle = await env.client.start_workflow(
                OperationWorkflow.run,
                args=[ws_id, "Find solar panels", op_id],
                id=f"test-op-{uuid.uuid4()}",
                task_queue="mako",
            )
            res = await handle.result()
            assert res["operation_id"] == op_id