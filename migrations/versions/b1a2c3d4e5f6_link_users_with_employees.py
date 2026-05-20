"""link users with employees

Revision ID: b1a2c3d4e5f6
Revises: c9f6e3a1b2d4
Create Date: 2026-03-31 17:30:00.000000

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = "b1a2c3d4e5f6"
down_revision: Union[str, Sequence[str], None] = "c9f6e3a1b2d4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


document_type_enum = postgresql.ENUM(
    "DNI",
    "Pasaporte",
    "Carnet de Extranjería",
    "Cédula de Ciudadanía",
    "Cédula de Extranjería",
    "Número Único de Identificación Personal",
    name="document_type",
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
                WHERE typname = 'document_type'
            ) THEN
                CREATE TYPE document_type AS ENUM (
                    'DNI',
                    'Pasaporte',
                    'Carnet de Extranjería',
                    'Cédula de Ciudadanía',
                    'Cédula de Extranjería',
                    'Número Único de Identificación Personal'
                );
            END IF;
        END
        $$;
        """
    )

    op.create_table(
        "empleados",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nombre", sa.String(length=100), nullable=False),
        sa.Column("tipo_documento", document_type_enum, nullable=False),
        sa.Column("numero_documento", sa.String(length=50), nullable=False),
        sa.Column("email", sa.String(length=120), nullable=False),
        sa.Column("cargo_id", sa.Integer(), nullable=False),
        sa.Column("jefe_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["cargo_id"], ["cargos.id"]),
        sa.ForeignKeyConstraint(["jefe_id"], ["empleados.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("numero_documento"),
    )
    op.create_index(op.f("ix_empleados_id"), "empleados", ["id"], unique=False)
    op.create_index(op.f("ix_empleados_email"), "empleados", ["email"], unique=True)
    op.create_index(op.f("ix_empleados_cargo_id"), "empleados", ["cargo_id"], unique=False)
    op.create_index(op.f("ix_empleados_jefe_id"), "empleados", ["jefe_id"], unique=False)

    op.add_column("users", sa.Column("empleado_id", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_users_empleado_id"), "users", ["empleado_id"], unique=True)
    op.create_foreign_key(
        "fk_users_empleado_id_empleados",
        "users",
        "empleados",
        ["empleado_id"],
        ["id"],
    )
    op.alter_column("users", "cargo_id", existing_type=sa.Integer(), nullable=True)


def downgrade() -> None:
    op.alter_column("users", "cargo_id", existing_type=sa.Integer(), nullable=False)
    op.drop_constraint("fk_users_empleado_id_empleados", "users", type_="foreignkey")
    op.drop_index(op.f("ix_users_empleado_id"), table_name="users")
    op.drop_column("users", "empleado_id")

    op.drop_index(op.f("ix_empleados_jefe_id"), table_name="empleados")
    op.drop_index(op.f("ix_empleados_cargo_id"), table_name="empleados")
    op.drop_index(op.f("ix_empleados_email"), table_name="empleados")
    op.drop_index(op.f("ix_empleados_id"), table_name="empleados")
    op.drop_table("empleados")

    op.execute("DROP TYPE IF EXISTS document_type")
