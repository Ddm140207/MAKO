import uuid, enum
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, JSON, Uuid, Text, Enum as SAEnum, Integer, Float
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
    workspace_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True, index=True)
    task_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True)
    supplier_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True, index=True)
    procurement_request_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), nullable=True, index=True)

    # ElevenLabs identifiers
    elevenlabs_conversation_id: Mapped[str | None] = mapped_column(String(200), nullable=True, unique=True, index=True)
    agent_id: Mapped[str | None] = mapped_column(String(200), nullable=True)
    phone_number_id: Mapped[str | None] = mapped_column(String(200), nullable=True)
    provider_call_id: Mapped[str | None] = mapped_column(String(200), nullable=True)

    # direction & numbers
    direction: Mapped[str] = mapped_column(String(20), default="outbound")  # inbound | outbound
    caller_number: Mapped[str | None] = mapped_column(String(60), nullable=True)
    recipient_number: Mapped[str | None] = mapped_column(String(60), nullable=True)
    to_number: Mapped[str] = mapped_column(String(60), default="")
    from_number: Mapped[str | None] = mapped_column(String(60), nullable=True)
    agent_name: Mapped[str] = mapped_column(String(120), default="MAKO")

    # timing
    status: Mapped[CallStatus] = mapped_column(SAEnum(CallStatus), default=CallStatus.queued)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # content
    transcript: Mapped[str | None] = mapped_column(Text, nullable=True)
    call_summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    recording_reference: Mapped[str | None] = mapped_column(String(500), nullable=True)
    extracted_data: Mapped[dict] = mapped_column(JSON, default=dict)
    structured_result: Mapped[dict] = mapped_column(JSON, default=dict)
    failure_reason: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))