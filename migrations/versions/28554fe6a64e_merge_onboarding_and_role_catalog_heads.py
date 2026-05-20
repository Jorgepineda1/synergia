"""merge onboarding and role catalog heads

Revision ID: 28554fe6a64e
Revises: a4c8f1e2d9b0, 6f8a9b0c1d2e
Create Date: 2026-04-01 16:45:48.143523

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '28554fe6a64e'
down_revision: Union[str, Sequence[str], None] = ('a4c8f1e2d9b0', '6f8a9b0c1d2e')
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    pass


def downgrade() -> None:
    """Downgrade schema."""
    pass
