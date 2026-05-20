"""assign employee permissions to rrhh

Revision ID: d2c4b6e8f0a1
Revises: 28554fe6a64e
Create Date: 2026-04-01 18:05:00.000000

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "d2c4b6e8f0a1"
down_revision: Union[str, Sequence[str], None] = "28554fe6a64e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


EMPLOYEE_PERMISSION_NAMES = (
    "empleados.read",
    "empleados.create",
    "empleados.update",
    "empleados.delete",
)


def upgrade() -> None:
    quoted_permission_names = ", ".join(f"'{permission_name}'" for permission_name in EMPLOYEE_PERMISSION_NAMES)
    op.execute(
        f"""
        INSERT INTO role_permisos (role_id, permiso_id)
        SELECT r.id, p.id
        FROM roles r
        JOIN permisos p
          ON p.name IN ({quoted_permission_names})
        WHERE r.name = 'RRHH'
          AND p.state = TRUE
          AND NOT EXISTS (
            SELECT 1
            FROM role_permisos rp
            WHERE rp.role_id = r.id
              AND rp.permiso_id = p.id
          )
        """
    )


def downgrade() -> None:
    quoted_permission_names = ", ".join(f"'{permission_name}'" for permission_name in EMPLOYEE_PERMISSION_NAMES)
    op.execute(
        f"""
        DELETE FROM role_permisos rp
        USING roles r, permisos p
        WHERE rp.role_id = r.id
          AND rp.permiso_id = p.id
          AND r.name = 'RRHH'
          AND p.name IN ({quoted_permission_names})
        """
    )
