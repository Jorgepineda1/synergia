"""migrate user_roles to users.role_id

Revision ID: 20260227_02
Revises: 20260227_01
Create Date: 2026-02-27 03:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "20260227_02"
down_revision: Union[str, None] = "20260227_01"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _ensure_root_role(bind) -> int:
    root_id = bind.execute(
        sa.text("SELECT id FROM roles WHERE name = 'ROOT' LIMIT 1")
    ).scalar()
    if root_id is not None:
        return int(root_id)

    return int(
        bind.execute(
            sa.text(
                """
                INSERT INTO roles (name, description)
                VALUES ('ROOT', 'Acceso total al sistema')
                RETURNING id
                """
            )
        ).scalar_one()
    )


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = set(inspector.get_table_names())

    if "users" not in tables or "roles" not in tables:
        return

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
    if op.f("ix_users_role_id") not in user_indexes:
        op.create_index(op.f("ix_users_role_id"), "users", ["role_id"], unique=False)

    if "user_roles" in tables:
        op.execute(
            sa.text(
                """
                UPDATE users AS u
                SET role_id = ur.role_id
                FROM (
                    SELECT user_id, MIN(role_id) AS role_id
                    FROM user_roles
                    GROUP BY user_id
                ) AS ur
                WHERE u.id = ur.user_id AND u.role_id IS NULL
                """
            )
        )

    root_id = _ensure_root_role(bind)
    bind.execute(
        sa.text("UPDATE users SET role_id = :root_id WHERE role_id IS NULL"),
        {"root_id": root_id},
    )

    null_count = bind.execute(
        sa.text("SELECT COUNT(*) FROM users WHERE role_id IS NULL")
    ).scalar_one()
    if int(null_count) == 0:
        op.alter_column("users", "role_id", existing_type=sa.Integer(), nullable=False)

    if "user_roles" in tables:
        op.drop_table("user_roles")


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    tables = set(inspector.get_table_names())

    if "users" not in tables or "roles" not in tables:
        return

    if "user_roles" not in tables:
        op.create_table(
            "user_roles",
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("role_id", sa.Integer(), nullable=False),
            sa.ForeignKeyConstraint(["role_id"], ["roles.id"]),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
            sa.PrimaryKeyConstraint("user_id", "role_id"),
        )

    op.execute(
        sa.text(
            """
            INSERT INTO user_roles (user_id, role_id)
            SELECT id, role_id
            FROM users
            WHERE role_id IS NOT NULL
            ON CONFLICT DO NOTHING
            """
        )
    )

    user_columns = {col["name"] for col in inspector.get_columns("users")}
    if "role_id" in user_columns:
        user_indexes = {idx["name"] for idx in inspector.get_indexes("users")}
        if op.f("ix_users_role_id") in user_indexes:
            op.drop_index(op.f("ix_users_role_id"), table_name="users")
        op.drop_column("users", "role_id")
