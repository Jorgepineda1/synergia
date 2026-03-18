"""merge rls and solicitudes branches

Revision ID: 9d2a4c6e1b3f
Revises: 4b7f8e9a1c2d, f762bf4c0432
Create Date: 2026-03-17 11:00:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "9d2a4c6e1b3f"
down_revision: Union[str, Sequence[str], None] = ("4b7f8e9a1c2d", "f762bf4c0432")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
