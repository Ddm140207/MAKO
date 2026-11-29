"""make call_sessions workspace_id nullable

Revision ID: 340cb9e48366
Revises: 0f42417cde7b
Create Date: 2026-11-28 20:50:50.652563

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '340cb9e48366'
down_revision: Union[str, Sequence[str], None] = '0f42417cde7b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    with op.batch_alter_table('call_sessions') as batch_op:
        batch_op.alter_column('workspace_id', existing_type=sa.CHAR(length=32), nullable=True)


def downgrade() -> None:
    """Downgrade schema."""
    with op.batch_alter_table('call_sessions') as batch_op:
        batch_op.alter_column('workspace_id', existing_type=sa.CHAR(length=32), nullable=False)
