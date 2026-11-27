import uuid
from datetime import datetime, timezone
from sqlalchemy import DateTime, JSON, Uuid, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base


class OrganizationSettings(Base):
    __tablename__ = "organization_settings"
    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("organizations.id"), unique=True, index=True)
    settings: Mapped[dict] = mapped_column(JSON, default=dict)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))