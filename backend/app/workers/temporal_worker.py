import asyncio
from temporalio.client import Client
from temporalio.worker import Worker
from app.core.config import get_settings
from app.temporal.workflows import OperationWorkflow
from app.temporal.activities import decompose_activity, execute_task_activity, complete_operation_activity


async def main():
    settings = get_settings()
    client = await Client.connect(settings.TEMPORAL_HOST, namespace=settings.TEMPORAL_NAMESPACE)
    worker = Worker(client, task_queue="mako", workflows=[OperationWorkflow], activities=[decompose_activity, execute_task_activity, complete_operation_activity])
    await worker.run()


if __name__ == "__main__":
    asyncio.run(main())