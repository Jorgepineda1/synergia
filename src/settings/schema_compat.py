from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

_schema_ready: bool | None = None


def users_have_email_verification(engine: Engine) -> bool:
    inspector = inspect(engine)
    columns = {column["name"] for column in inspector.get_columns("users")}
    return "email_verified_at" in columns


def email_verification_tokens_table_exists(engine: Engine) -> bool:
    return inspect(engine).has_table("email_verification_tokens")


def email_verification_schema_ready(engine: Engine) -> bool:
    global _schema_ready
    if _schema_ready is None:
        _schema_ready = users_have_email_verification(engine)
    return _schema_ready


def _apply_root_db_context(conn) -> None:
    conn.execute(
        text(
            """
            SELECT
                set_config('app.user_id', '0', true),
                set_config('app.role', 'ROOT', true)
            """
        )
    )


def ensure_auth_email_schema(engine: Engine) -> None:
    """Alinea la BD con el modelo de verificación de correo (sin depender de Alembic CLI)."""
    global _schema_ready

    if not users_have_email_verification(engine):
        with engine.connect() as conn:
            conn = conn.execution_options(isolation_level="AUTOCOMMIT")
            conn.execute(
                text(
                    "ALTER TABLE users "
                    "ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP NULL"
                )
            )

    if users_have_email_verification(engine):
        with engine.begin() as conn:
            _apply_root_db_context(conn)
            conn.execute(
                text(
                    "UPDATE users "
                    "SET email_verified_at = CURRENT_TIMESTAMP "
                    "WHERE email_verified_at IS NULL"
                )
            )

    if not email_verification_tokens_table_exists(engine):
        with engine.connect() as conn:
            conn = conn.execution_options(isolation_level="AUTOCOMMIT")
            conn.execute(
                text(
                    """
                    CREATE TABLE IF NOT EXISTS email_verification_tokens (
                        id SERIAL PRIMARY KEY,
                        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                        token_hash VARCHAR(64) NOT NULL UNIQUE,
                        expires_at TIMESTAMP NOT NULL,
                        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        consumed_at TIMESTAMP NULL
                    )
                    """
                )
            )
            conn.execute(
                text(
                    "CREATE INDEX IF NOT EXISTS ix_email_verification_tokens_user_id "
                    "ON email_verification_tokens (user_id)"
                )
            )
            conn.execute(
                text(
                    "CREATE INDEX IF NOT EXISTS ix_email_verification_tokens_token_hash "
                    "ON email_verification_tokens (token_hash)"
                )
            )

    _schema_ready = users_have_email_verification(engine)


def ensure_puestos_permissions_for_rrhh(engine: Engine) -> None:
    """Garantiza permisos de puestos y su asignación al rol RRHH."""
    with engine.begin() as conn:
        _apply_root_db_context(conn)
        for name, description in (
            ("puestos.read", "Ver plano y disponibilidad de puestos físicos"),
            ("puestos.assign", "Asignar puestos físicos a colaboradores en onboarding"),
        ):
            conn.execute(
                text(
                    """
                    INSERT INTO permisos (name, description, state)
                    SELECT :name, :description, TRUE
                    WHERE NOT EXISTS (
                        SELECT 1 FROM permisos WHERE name = :name
                    )
                    """
                ),
                {"name": name, "description": description},
            )
            conn.execute(
                text(
                    """
                    INSERT INTO role_permisos (role_id, permiso_id)
                    SELECT r.id, p.id
                    FROM roles r
                    JOIN permisos p ON p.name = :name
                    WHERE r.name = 'RRHH'
                      AND p.state = TRUE
                      AND NOT EXISTS (
                        SELECT 1 FROM role_permisos rp
                        WHERE rp.role_id = r.id AND rp.permiso_id = p.id
                      )
                    """
                ),
                {"name": name},
            )
