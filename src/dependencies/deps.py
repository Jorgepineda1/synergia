from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy import select, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.role import Role
from src.models.user import User
from src.settings.database import get_db
from src.settings.security import unauthorized_exception, verify_password


basic_security = HTTPBasic(auto_error=False)


def _apply_db_auth_context(db: Session, user: User) -> None:
    role_name = user.role.name if user.role else ""

    # Propagate the authenticated app user to the current DB transaction so RLS
    # and triggers can enforce the same identity/role model as FastAPI Basic Auth.
    db.execute(
        text(
            """
            SELECT
                set_config('app.user_id', :user_id, true),
                set_config('app.role', :role_name, true)
            """
        ),
        {"user_id": str(user.id), "role_name": role_name},
    )


def get_current_user(
    credentials: Annotated[HTTPBasicCredentials | None, Depends(basic_security)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None:
        raise unauthorized_exception("Debes autenticarte con Basic Auth")

    stmt = (
        select(User)
        .options(
            selectinload(User.role).selectinload(Role.permisos),
            selectinload(User.empleado),
            selectinload(User.cargo).selectinload(Cargo.area),
        )
        .where(User.username == credentials.username)
    )
    try:
        user = db.scalar(stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al cargar el usuario actual",
        ) from exc
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise unauthorized_exception()
    if not user.state:
        raise HTTPException(status_code=403, detail="Usuario eliminado")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")
    _apply_db_auth_context(db, user)
    return user


def require_roles(*allowed_roles: str) -> Callable[[User], User]:
    def dependency(
        current_user: Annotated[User, Depends(get_current_user)],
    ) -> User:
        role_name = current_user.role.name if current_user.role else None
        if role_name not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"Se requiere uno de estos roles: {', '.join(allowed_roles)}",
            )
        return current_user

    return dependency


def has_permission(current_user: User, permission_name: str) -> bool:
    role_name = current_user.role.name if current_user.role else None
    if role_name == "ROOT":
        return True
    if current_user.role is None:
        return False

    return any(
        permiso.state and permiso.name == permission_name
        for permiso in current_user.role.permisos
    )


def require_permissions(*permission_names: str) -> Callable[[User], User]:
    def dependency(
        current_user: Annotated[User, Depends(get_current_user)],
    ) -> User:
        missing_permissions = [
            permission_name
            for permission_name in permission_names
            if not has_permission(current_user, permission_name)
        ]
        if missing_permissions:
            raise HTTPException(
                status_code=403,
                detail=(
                    "Se requieren estos permisos: "
                    + ", ".join(missing_permissions)
                ),
            )
        return current_user

    return dependency
