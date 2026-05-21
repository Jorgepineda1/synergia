"""puestos permissions for rrhh

Revision ID: b3d5e7f9a1c2
Revises: a1b2c3d4e5f7
Create Date: 2026-05-19

"""

from typing import Sequence, Union

from alembic import op


revision: str = "b3d5e7f9a1c2"
down_revision: Union[str, Sequence[str], None] = "a1b2c3d4e5f7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


PUESTO_PERMISSIONS = (
    ("puestos.read", "Ver plano y disponibilidad de puestos físicos"),
    ("puestos.assign", "Asignar puestos físicos a colaboradores en onboarding"),
)


def upgrade() -> None:
    for name, description in PUESTO_PERMISSIONS:
        op.execute(
            f"""
            INSERT INTO permisos (name, description, state)
            SELECT '{name}', '{description}', TRUE
            WHERE NOT EXISTS (
                SELECT 1 FROM permisos WHERE name = '{name}'
            )
            """
        )

    quoted_names = ", ".join(f"'{name}'" for name, _ in PUESTO_PERMISSIONS)
    op.execute(
        f"""
        INSERT INTO role_permisos (role_id, permiso_id)
        SELECT r.id, p.id
        FROM roles r
        JOIN permisos p ON p.name IN ({quoted_names})
        WHERE r.name = 'RRHH'
          AND p.state = TRUE
          AND NOT EXISTS (
            SELECT 1
            FROM role_permisos rp
            WHERE rp.role_id = r.id AND rp.permiso_id = p.id
          )
        """
    )


def downgrade() -> None:
    quoted_names = ", ".join(f"'{name}'" for name, _ in PUESTO_PERMISSIONS)
    op.execute(
        f"""
        DELETE FROM role_permisos rp
        USING roles r, permisos p
        WHERE rp.role_id = r.id
          AND rp.permiso_id = p.id
          AND r.name = 'RRHH'
          AND p.name IN ({quoted_names})
        """
    )
