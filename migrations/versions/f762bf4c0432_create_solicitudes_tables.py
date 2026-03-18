"""create solicitudes tables

Revision ID: f762bf4c0432
Revises: e7c0cfcb28e4
Create Date: 2026-03-10 21:59:05.883948

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "f762bf4c0432"
down_revision: Union[str, Sequence[str], None] = "e7c0cfcb28e4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "activos",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nombre", sa.String(length=100), nullable=False),
        sa.Column("tipo", sa.String(length=50), nullable=False),
        sa.Column("descripcion", sa.Text(), nullable=False),
        sa.Column("estado", sa.String(length=20), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_table(
        "solicitudes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("codigo", sa.String(length=30), nullable=False),
        sa.Column("descripcion", sa.Text(), nullable=True),
        sa.Column("estado", sa.String(length=20), nullable=False),
        sa.Column("fecha_creacion", sa.DateTime(), nullable=False),
        sa.Column("fecha_actualizacion", sa.DateTime(), nullable=True),
        sa.Column("usuario_id", sa.Integer(), nullable=False),
        sa.Column("creado_por", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["creado_por"], ["users.id"]),
        sa.ForeignKeyConstraint(["usuario_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("codigo"),
    )
    op.create_index(op.f("ix_solicitudes_id"), "solicitudes", ["id"], unique=False)
    op.create_table(
        "activo_solicitud",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("solicitud_id", sa.Integer(), nullable=False),
        sa.Column("activo_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["activo_id"], ["activos.id"]),
        sa.ForeignKeyConstraint(["solicitud_id"], ["solicitudes.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_activo_solicitud_activo_id"), "activo_solicitud", ["activo_id"], unique=False)
    op.create_index(op.f("ix_activo_solicitud_solicitud_id"), "activo_solicitud", ["solicitud_id"], unique=False)
    op.create_table(
        "historia_solicitudes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("solicitud_id", sa.Integer(), nullable=False),
        sa.Column("estado_anterior", sa.String(length=20), nullable=False),
        sa.Column("estado_nuevo", sa.String(length=20), nullable=False),
        sa.Column("fecha_cambio", sa.DateTime(), nullable=False),
        sa.Column("usuario_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["solicitud_id"], ["solicitudes.id"]),
        sa.ForeignKeyConstraint(["usuario_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_historia_solicitudes_solicitud_id"), "historia_solicitudes", ["solicitud_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_historia_solicitudes_solicitud_id"), table_name="historia_solicitudes")
    op.drop_table("historia_solicitudes")
    op.drop_index(op.f("ix_activo_solicitud_solicitud_id"), table_name="activo_solicitud")
    op.drop_index(op.f("ix_activo_solicitud_activo_id"), table_name="activo_solicitud")
    op.drop_table("activo_solicitud")
    op.drop_index(op.f("ix_solicitudes_id"), table_name="solicitudes")
    op.drop_table("solicitudes")
    op.drop_table("activos")
