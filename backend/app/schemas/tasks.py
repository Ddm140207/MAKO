from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from app.models.tasks import TaskStatus


class TaskCreate(BaseModel):
    workspace_id: UUID
    title: str
    objective: str
    instructions: str | None = None
    parent_task_id: UUID | None = None
    operation_id: UUID | None = None
    assigned_agent: str | None = None
    dependencies: list[UUID] = []
    tool_permissions: list[str] = []
    requires_approval: bool = False


class TaskOut(BaseModel):
    id: UUID
    workspace_id: UUID
    parent_task_id: UUID | None = None
    operation_id: UUID | None = None
    title: str
    objective: str
    instructions: str | None = None
    assigned_agent: str | None = None
    status: TaskStatus
    dependencies: list = []
    input_data: dict = {}
    output_data: dict = {}
    tool_permissions: list = []
    requires_approval: bool = False
    error: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TaskStatusUpdate(BaseModel):
    status: TaskStatus
    output_data: dict | None = None
    error: str | None = None