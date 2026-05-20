"""create procesos onboarding table

Revision ID: 6f8a9b0c1d2e
Revises: b1a2c3d4e5f6
Create Date: 2026-04-01 16:55:00.000000

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "6f8a9b0c1d2e"
down_revision: Union[str, Sequence[str], None] = "b1a2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


estado_proceso_onboarding_enum = postgresql.ENUM(
    "registrado",
    "en_proceso",
    "cerrado",
    name="estado_proceso_onboarding",
    create_type=False,
)


def upgrade() -> None:
    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM pg_type
                WHERE typname = 'estado_proceso_onboarding'
            ) THEN
                CREATE TYPE estado_proceso_onboarding AS ENUM (
                    'registrado',
                    'en_proceso',
                    'cerrado'
                );
            END IF;
        END
        $$;
        """
    )

    op.create_table(
        "procesos_onboarding",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("codigo_proceso", sa.String(length=30), nullable=False),
        sa.Column("empleado_id", sa.Integer(), nullable=False),
        sa.Column("fecha_ingreso", sa.Date(), nullable=False),
        sa.Column("fecha_creacion", sa.DateTime(), nullable=False),
        sa.Column(
            "estado",
            estado_proceso_onboarding_enum,
            nullable=False,
            server_default="registrado",
        ),
        sa.Column("fecha_cierre", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["empleado_id"], ["empleados.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("codigo_proceso"),
    )
    op.create_index(op.f("ix_procesos_onboarding_id"), "procesos_onboarding", ["id"], unique=False)
    op.create_index(
        op.f("ix_procesos_onboarding_codigo_proceso"),
        "procesos_onboarding",
        ["codigo_proceso"],
        unique=True,
    )
    op.create_index(
        op.f("ix_procesos_onboarding_empleado_id"),
        "procesos_onboarding",
        ["empleado_id"],
        unique=False,
    )
    op.alter_column("procesos_onboarding", "estado", server_default=None)


def downgrade() -> None:
    op.drop_index(op.f("ix_procesos_onboarding_empleado_id"), table_name="procesos_onboarding")
    op.drop_index(op.f("ix_procesos_onboarding_codigo_proceso"), table_name="procesos_onboarding")
    op.drop_index(op.f("ix_procesos_onboarding_id"), table_name="procesos_onboarding")
    op.drop_table("procesos_onboarding")
    op.execute("DROP TYPE IF EXISTS estado_proceso_onboarding")
