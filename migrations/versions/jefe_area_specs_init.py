"""Create especificacion tecnica table.

Revision ID: jefe_area_specs_init
Revises: d2c4b6e8f0a1
Create Date: 2024-04-14 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision = 'jefe_area_specs_init'
down_revision = 'd2c4b6e8f0a1'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'especificacion_tecnica',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('id_onboarding', sa.Integer(), nullable=False),
        sa.Column('tipo_computador', sa.String(length=30), nullable=True),
        sa.Column('licencias_software', postgresql.JSONB(), nullable=True),
        sa.Column('tallas_uniforme', postgresql.JSONB(), nullable=True),
        sa.Column('observaciones', sa.Text(), nullable=True),
        sa.Column('fecha_registro', sa.DateTime(), nullable=False),
        sa.Column('id_usuario_jefe', sa.Integer(), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['id_onboarding'], ['procesos_onboarding.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['id_usuario_jefe'], ['users.id']),
        sa.UniqueConstraint('id_onboarding')
    )
    op.create_index(op.f('ix_especificacion_tecnica_id'), 'especificacion_tecnica', ['id'])
    op.create_index(op.f('ix_especificacion_tecnica_id_onboarding'), 'especificacion_tecnica', ['id_onboarding'])
    op.create_index(op.f('ix_especificacion_tecnica_id_usuario_jefe'), 'especificacion_tecnica', ['id_usuario_jefe'])


def downgrade() -> None:
    op.drop_index(op.f('ix_especificacion_tecnica_id_usuario_jefe'), table_name='especificacion_tecnica')
    op.drop_index(op.f('ix_especificacion_tecnica_id_onboarding'), table_name='especificacion_tecnica')
    op.drop_index(op.f('ix_especificacion_tecnica_id'), table_name='especificacion_tecnica')
    op.drop_table('especificacion_tecnica')
