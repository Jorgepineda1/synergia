"""Add onboarding templates and solicitud items.

Revision ID: plantillas_sol_items
Revises: items_catalog_core
Create Date: 2026-05-03 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "plantillas_sol_items"
down_revision = "items_catalog_core"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "plantilla_onboarding",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("cargo_id", sa.Integer(), nullable=False),
        sa.Column("version", sa.Integer(), nullable=False),
        sa.Column("vigente_desde", sa.Date(), nullable=False),
        sa.Column("vigente_hasta", sa.Date(), nullable=True),
        sa.Column("activa", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.ForeignKeyConstraint(["cargo_id"], ["cargos.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("cargo_id", "version", name="uq_plantilla_onboarding_cargo_version"),
    )
    op.create_index(op.f("ix_plantilla_onboarding_id"), "plantilla_onboarding", ["id"])
    op.create_index(op.f("ix_plantilla_onboarding_cargo_id"), "plantilla_onboarding", ["cargo_id"])

    op.create_table(
        "plantilla_item",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("plantilla_id", sa.Integer(), nullable=False),
        sa.Column("item_id", sa.Integer(), nullable=False),
        sa.Column("sla_dias", sa.Integer(), nullable=False),
        sa.Column("requiere_validacion_jefe", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.ForeignKeyConstraint(["plantilla_id"], ["plantilla_onboarding.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["item_id"], ["items.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("plantilla_id", "item_id", name="uq_plantilla_item_item"),
    )
    op.create_index(op.f("ix_plantilla_item_id"), "plantilla_item", ["id"])
    op.create_index(op.f("ix_plantilla_item_plantilla_id"), "plantilla_item", ["plantilla_id"])
    op.create_index(op.f("ix_plantilla_item_item_id"), "plantilla_item", ["item_id"])

    op.add_column("procesos_onboarding", sa.Column("plantilla_id", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_procesos_onboarding_plantilla_id"), "procesos_onboarding", ["plantilla_id"])
    op.create_foreign_key(
        "fk_procesos_onboarding_plantilla",
        "procesos_onboarding",
        "plantilla_onboarding",
        ["plantilla_id"],
        ["id"],
    )

    op.create_table(
        "solicitud_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("solicitud_id", sa.Integer(), nullable=False),
        sa.Column("item_id", sa.Integer(), nullable=False),
        sa.Column("estado", sa.String(length=20), server_default="pendiente", nullable=False),
        sa.Column("fecha_limite", sa.Date(), nullable=True),
        sa.Column("fecha_entrega", sa.Date(), nullable=True),
        sa.Column("requiere_validacion_jefe", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("observaciones", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["solicitud_id"], ["solicitudes.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["item_id"], ["items.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_solicitud_items_id"), "solicitud_items", ["id"])
    op.create_index(op.f("ix_solicitud_items_solicitud_id"), "solicitud_items", ["solicitud_id"])
    op.create_index(op.f("ix_solicitud_items_item_id"), "solicitud_items", ["item_id"])

    op.add_column("activo_solicitud", sa.Column("solicitud_item_id", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_activo_solicitud_solicitud_item_id"), "activo_solicitud", ["solicitud_item_id"])
    op.create_foreign_key(
        "fk_activo_solicitud_solicitud_item",
        "activo_solicitud",
        "solicitud_items",
        ["solicitud_item_id"],
        ["id"],
    )


def downgrade() -> None:
    op.drop_constraint("fk_activo_solicitud_solicitud_item", "activo_solicitud", type_="foreignkey")
    op.drop_index(op.f("ix_activo_solicitud_solicitud_item_id"), table_name="activo_solicitud")
    op.drop_column("activo_solicitud", "solicitud_item_id")

    op.drop_index(op.f("ix_solicitud_items_item_id"), table_name="solicitud_items")
    op.drop_index(op.f("ix_solicitud_items_solicitud_id"), table_name="solicitud_items")
    op.drop_index(op.f("ix_solicitud_items_id"), table_name="solicitud_items")
    op.drop_table("solicitud_items")

    op.drop_constraint("fk_procesos_onboarding_plantilla", "procesos_onboarding", type_="foreignkey")
    op.drop_index(op.f("ix_procesos_onboarding_plantilla_id"), table_name="procesos_onboarding")
    op.drop_column("procesos_onboarding", "plantilla_id")

    op.drop_index(op.f("ix_plantilla_item_item_id"), table_name="plantilla_item")
    op.drop_index(op.f("ix_plantilla_item_plantilla_id"), table_name="plantilla_item")
    op.drop_index(op.f("ix_plantilla_item_id"), table_name="plantilla_item")
    op.drop_table("plantilla_item")

    op.drop_index(op.f("ix_plantilla_onboarding_cargo_id"), table_name="plantilla_onboarding")
    op.drop_index(op.f("ix_plantilla_onboarding_id"), table_name="plantilla_onboarding")
    op.drop_table("plantilla_onboarding")
