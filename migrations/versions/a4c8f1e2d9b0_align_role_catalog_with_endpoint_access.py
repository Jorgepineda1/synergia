"""align role catalog with endpoint access

Revision ID: a4c8f1e2d9b0
Revises: b1a2c3d4e5f6
Create Date: 2026-03-31 19:45:00.000000

"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "a4c8f1e2d9b0"
down_revision: Union[str, Sequence[str], None] = "b1a2c3d4e5f6"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        UPDATE roles
        SET
            name = CASE
                WHEN name = 'RRHH_ADMIN' THEN 'RRHH'
                ELSE name
            END,
            description = CASE
                WHEN name = 'ROOT' THEN 'Acceso total a todos los endpoints administrativos y de configuracion del sistema.'
                WHEN name IN ('RRHH', 'RRHH_ADMIN') THEN 'Puede consultar roles, usuarios, areas y cargos activos; ademas puede gestionar empleados.'
                WHEN name = 'JEFE_INMEDIATO' THEN 'Sin endpoints exclusivos en esta version; rol reservado para aprobaciones y seguimiento operativo.'
                WHEN name = 'OPERADOR_AREA' THEN 'Sin endpoints exclusivos en esta version; rol reservado para la operacion del onboarding por area.'
                ELSE description
            END
        """
    )


def downgrade() -> None:
    op.execute(
        """
        UPDATE roles
        SET
            name = CASE
                WHEN name = 'RRHH' THEN 'RRHH_ADMIN'
                ELSE name
            END,
            description = CASE
                WHEN name = 'ROOT' THEN 'Acceso total a la administracion del sistema'
                WHEN name = 'RRHH' THEN 'Gestion integral del onboarding desde recursos humanos'
                WHEN name = 'JEFE_INMEDIATO' THEN 'Gestion y seguimiento de solicitudes del equipo'
                WHEN name = 'OPERADOR_AREA' THEN 'Operacion de solicitudes y asignacion de actividades por area'
                ELSE description
            END
        """
    )
