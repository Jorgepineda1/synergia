"""align domain state and catalogs

Revision ID: 8f3d2b4c1a90
Revises: 5364ec8acddc
Create Date: 2026-03-03 11:30:00.000000

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "8f3d2b4c1a90"
down_revision: Union[str, Sequence[str], None] = "5364ec8acddc"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("gerencia", sa.Column("description", sa.String(length=255), nullable=True))
    op.add_column("gerencia", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.add_column("permisos", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.add_column("roles", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.add_column("areas", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.add_column("cargos", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.add_column("users", sa.Column("state", sa.Boolean(), server_default=sa.true(), nullable=False))

    op.alter_column("areas", "id_responsable", existing_type=sa.Integer(), nullable=True)

    op.alter_column("gerencia", "state", server_default=None)
    op.alter_column("permisos", "state", server_default=None)
    op.alter_column("roles", "state", server_default=None)
    op.alter_column("areas", "state", server_default=None)
    op.alter_column("cargos", "state", server_default=None)
    op.alter_column("users", "state", server_default=None)


def downgrade() -> None:
    op.alter_column("areas", "id_responsable", existing_type=sa.Integer(), nullable=False)

    op.drop_column("users", "state")
    op.drop_column("cargos", "state")
    op.drop_column("areas", "state")
    op.drop_column("roles", "state")
    op.drop_column("permisos", "state")
    op.drop_column("gerencia", "state")
    op.drop_column("gerencia", "description")
