"""initial schema

Revision ID: 20260227_01
Revises:
Create Date: 2026-02-27 02:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "20260227_01"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    existing_tables = set(inspector.get_table_names())

    if "roles" not in existing_tables:
        op.create_table(
            "roles",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("name", sa.String(length=50), nullable=False),
            sa.Column("description", sa.String(length=255), nullable=True),
            sa.PrimaryKeyConstraint("id"),
        )
    role_indexes = {idx["name"] for idx in inspector.get_indexes("roles")}
    if op.f("ix_roles_id") not in role_indexes:
        op.create_index(op.f("ix_roles_id"), "roles", ["id"], unique=False)
    if op.f("ix_roles_name") not in role_indexes:
        op.create_index(op.f("ix_roles_name"), "roles", ["name"], unique=True)

    if "users" not in existing_tables:
        op.create_table(
            "users",
            sa.Column("id", sa.Integer(), nullable=False),
            sa.Column("username", sa.String(length=50), nullable=False),
            sa.Column("email", sa.String(length=120), nullable=False),
            sa.Column("full_name", sa.String(length=120), nullable=True),
            sa.Column("hashed_password", sa.String(length=255), nullable=False),
            sa.Column("is_active", sa.Boolean(), nullable=False),
            sa.Column("role_id", sa.Integer(), nullable=False),
            sa.ForeignKeyConstraint(["role_id"], ["roles.id"]),
            sa.PrimaryKeyConstraint("id"),
        )
    else:
        user_columns = {col["name"] for col in inspector.get_columns("users")}
        if "role_id" not in user_columns:
            op.add_column("users", sa.Column("role_id", sa.Integer(), nullable=True))
            op.create_foreign_key(
                "fk_users_role_id_roles",
                "users",
                "roles",
                ["role_id"],
                ["id"],
            )
    user_indexes = {idx["name"] for idx in inspector.get_indexes("users")}
    if op.f("ix_users_email") not in user_indexes:
        op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)
    if op.f("ix_users_id") not in user_indexes:
        op.create_index(op.f("ix_users_id"), "users", ["id"], unique=False)
    if op.f("ix_users_username") not in user_indexes:
        op.create_index(op.f("ix_users_username"), "users", ["username"], unique=True)
    if op.f("ix_users_role_id") not in user_indexes:
        op.create_index(op.f("ix_users_role_id"), "users", ["role_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_users_role_id"), table_name="users")

    op.drop_index(op.f("ix_users_username"), table_name="users")
    op.drop_index(op.f("ix_users_id"), table_name="users")
    op.drop_index(op.f("ix_users_email"), table_name="users")
    op.drop_table("users")

    op.drop_index(op.f("ix_roles_name"), table_name="roles")
    op.drop_index(op.f("ix_roles_id"), table_name="roles")
    op.drop_table("roles")
