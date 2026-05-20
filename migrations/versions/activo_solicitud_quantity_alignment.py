"""Align activos and solicitud item quantities.

Revision ID: activo_sol_qty_align
Revises: plantillas_sol_items
Create Date: 2026-05-10 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "activo_sol_qty_align"
down_revision = "plantillas_sol_items"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "plantilla_item",
        sa.Column(
            "cantidad_solicitada",
            sa.Integer(),
            server_default="1",
            nullable=False,
        ),
    )
    op.create_check_constraint(
        "ck_plantilla_item_cantidad_positiva",
        "plantilla_item",
        "cantidad_solicitada > 0",
    )

    op.add_column(
        "solicitud_items",
        sa.Column(
            "cantidad_solicitada",
            sa.Integer(),
            server_default="1",
            nullable=False,
        ),
    )
    op.create_check_constraint(
        "ck_solicitud_items_cantidad_positiva",
        "solicitud_items",
        "cantidad_solicitada > 0",
    )
    op.create_unique_constraint(
        "uq_solicitud_items_item",
        "solicitud_items",
        ["solicitud_id", "item_id"],
    )

    op.drop_constraint("fk_activo_solicitud_solicitud_item", "activo_solicitud", type_="foreignkey")
    op.drop_index(op.f("ix_activo_solicitud_solicitud_item_id"), table_name="activo_solicitud")
    op.drop_column("activo_solicitud", "solicitud_item_id")

    op.drop_column("activos", "nombre")
    op.drop_column("activos", "tipo")
    op.drop_column("activos", "descripcion")
    op.alter_column("activos", "item_id", existing_type=sa.Integer(), nullable=False)


def downgrade() -> None:
    op.alter_column("activos", "item_id", existing_type=sa.Integer(), nullable=True)
    op.add_column("activos", sa.Column("descripcion", sa.Text(), server_default="", nullable=False))
    op.add_column("activos", sa.Column("tipo", sa.String(length=50), server_default="", nullable=False))
    op.add_column("activos", sa.Column("nombre", sa.String(length=100), server_default="", nullable=False))

    op.add_column("activo_solicitud", sa.Column("solicitud_item_id", sa.Integer(), nullable=True))
    op.create_index(
        op.f("ix_activo_solicitud_solicitud_item_id"),
        "activo_solicitud",
        ["solicitud_item_id"],
    )
    op.create_foreign_key(
        "fk_activo_solicitud_solicitud_item",
        "activo_solicitud",
        "solicitud_items",
        ["solicitud_item_id"],
        ["id"],
    )

    op.drop_constraint("uq_solicitud_items_item", "solicitud_items", type_="unique")
    op.drop_constraint(
        "ck_solicitud_items_cantidad_positiva",
        "solicitud_items",
        type_="check",
    )
    op.drop_column("solicitud_items", "cantidad_solicitada")

    op.drop_constraint(
        "ck_plantilla_item_cantidad_positiva",
        "plantilla_item",
        type_="check",
    )
    op.drop_column("plantilla_item", "cantidad_solicitada")
