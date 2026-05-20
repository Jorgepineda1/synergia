"""Create items catalog and link activos.

Revision ID: items_catalog_core
Revises: sol_onboarding_core_align
Create Date: 2026-05-03 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "items_catalog_core"
down_revision = "sol_onboarding_core_align"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nombre", sa.String(length=150), nullable=False),
        sa.Column("descripcion", sa.Text(), nullable=True),
        sa.Column("tipo_item", sa.String(length=50), nullable=True),
        sa.Column("requiere_serial", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("area_id", sa.Integer(), nullable=False),
        sa.Column("activo", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.ForeignKeyConstraint(["area_id"], ["areas.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_items_id"), "items", ["id"])
    op.create_index(op.f("ix_items_nombre"), "items", ["nombre"])
    op.create_index(op.f("ix_items_area_id"), "items", ["area_id"])

    op.create_foreign_key(
        "fk_activos_item_id_items",
        "activos",
        "items",
        ["item_id"],
        ["id"],
    )


def downgrade() -> None:
    op.drop_constraint("fk_activos_item_id_items", "activos", type_="foreignkey")
    op.drop_index(op.f("ix_items_area_id"), table_name="items")
    op.drop_index(op.f("ix_items_nombre"), table_name="items")
    op.drop_index(op.f("ix_items_id"), table_name="items")
    op.drop_table("items")
