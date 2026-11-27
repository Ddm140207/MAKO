from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Timestamped(ORMModel):
    id: UUID
    created_at: datetime