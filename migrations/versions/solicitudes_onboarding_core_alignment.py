"""Align core onboarding solicitudes flow.

Revision ID: sol_onboarding_core_align
Revises: jefe_area_specs_init
Create Date: 2026-05-03 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


revision = "sol_onboarding_core_align"
down_revision = "jefe_area_specs_init"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "cargos",
        sa.Column("es_operado", sa.Boolean(), server_default=sa.false(), nullable=False),
    )

    op.add_column("activos", sa.Column("item_id", sa.Integer(), nullable=True))
    op.add_column("activos", sa.Column("serial", sa.String(length=100), nullable=True))
    op.create_index(op.f("ix_activos_item_id"), "activos", ["item_id"])
    op.create_unique_constraint("uq_activos_serial", "activos", ["serial"])

    op.add_column("activo_solicitud", sa.Column("fecha_entrega", sa.Date(), nullable=True))
    op.add_column("activo_solicitud", sa.Column("fecha_devolucion", sa.Date(), nullable=True))
    op.add_column(
        "activo_solicitud",
        sa.Column("estado", sa.String(length=20), server_default="pendiente", nullable=False),
    )

    op.add_column("solicitudes", sa.Column("onboarding_id", sa.Integer(), nullable=True))
    op.add_column("solicitudes", sa.Column("area_id", sa.Integer(), nullable=True))
    op.add_column("solicitudes", sa.Column("fecha_limite", sa.Date(), nullable=True))
    op.add_column("solicitudes", sa.Column("fecha_entrega", sa.Date(), nullable=True))
    op.add_column("solicitudes", sa.Column("responsable_asignado", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_solicitudes_onboarding_id"), "solicitudes", ["onboarding_id"])
    op.create_index(op.f("ix_solicitudes_area_id"), "solicitudes", ["area_id"])
    op.create_foreign_key(
        "fk_solicitudes_onboarding_id_procesos",
        "solicitudes",
        "procesos_onboarding",
        ["onboarding_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_foreign_key(
        "fk_solicitudes_area_id_areas",
        "solicitudes",
        "areas",
        ["area_id"],
        ["id"],
    )
    op.create_foreign_key(
        "fk_solicitudes_responsable_users",
        "solicitudes",
        "users",
        ["responsable_asignado"],
        ["id"],
    )

    op.add_column("historia_solicitudes", sa.Column("observacion", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("historia_solicitudes", "observacion")

    op.drop_constraint("fk_solicitudes_responsable_users", "solicitudes", type_="foreignkey")
    op.drop_constraint("fk_solicitudes_area_id_areas", "solicitudes", type_="foreignkey")
    op.drop_constraint("fk_solicitudes_onboarding_id_procesos", "solicitudes", type_="foreignkey")
    op.drop_index(op.f("ix_solicitudes_area_id"), table_name="solicitudes")
    op.drop_index(op.f("ix_solicitudes_onboarding_id"), table_name="solicitudes")
    op.drop_column("solicitudes", "responsable_asignado")
    op.drop_column("solicitudes", "fecha_entrega")
    op.drop_column("solicitudes", "fecha_limite")
    op.drop_column("solicitudes", "area_id")
    op.drop_column("solicitudes", "onboarding_id")

    op.drop_column("activo_solicitud", "estado")
    op.drop_column("activo_solicitud", "fecha_devolucion")
    op.drop_column("activo_solicitud", "fecha_entrega")

    op.drop_constraint("uq_activos_serial", "activos", type_="unique")
    op.drop_index(op.f("ix_activos_item_id"), table_name="activos")
    op.drop_column("activos", "serial")
    op.drop_column("activos", "item_id")

    op.drop_column("cargos", "es_operado")
