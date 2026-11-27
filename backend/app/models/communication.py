import uuid, enum
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, JSON, Uuid, Text, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class CallStatus(str, enum.Enum):
    queued = "queued"
    in_progress = "in_progress"
    completed = "completed"
    failed = "failed"
    interrupted = "interrupted"


class CallSession(Base):
    __tablename__ = "call_sessions"
    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), index=True)
    task_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    provider_call_id: Mapped[str | None] = mapped_column(String(200), nullable=True)
    to_number: Mapped[str] = mapped_column(String(60))
    from_number: Mapped[str | None] = mapped_column(String(60), nullable=True)
    agent_name: Mapped[str] = mapped_column(String(120))
    status: Mapped[CallStatus] = mapped_column(SAEnum(CallStatus), default=CallStatus.queued)
    transcript: Mapped[str | None] = mapped_column(Text, nullable=True)
    structured_result: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))