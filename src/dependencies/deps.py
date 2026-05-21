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
from src.services.puesto_fisico_service import is_servicios_generales_area_name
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
            selectinload(User.area).selectinload(Area.gerencia),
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
    from src.settings.schema_compat import email_verification_schema_ready

    if email_verification_schema_ready(db.get_bind()) and user.email_verified_at is None:
        raise HTTPException(
            status_code=403,
            detail=(
                "Debes confirmar tu correo antes de usar la aplicación. "
                "Revisa tu bandeja de entrada o solicita un nuevo enlace."
            ),
        )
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


def _resolve_user_area(db: Session, user: User) -> Area | None:
    if user.area is not None:
        return user.area
    if user.area_id is None:
        return None
    return db.get(Area, user.area_id)


def user_can_read_puestos(db: Session, user: User) -> bool:
    if has_permission(user, "puestos.read"):
        return True
    role_name = user.role.name if user.role else None
    if role_name in ("ROOT", "RRHH"):
        return True
    if role_name != "OPERADOR_AREA":
        return False
    area = _resolve_user_area(db, user)
    return area is not None and area.state and is_servicios_generales_area_name(area.name)


def user_can_assign_puestos(db: Session, user: User) -> bool:
    if has_permission(user, "puestos.assign"):
        return True
    role_name = user.role.name if user.role else None
    return role_name in ("ROOT", "RRHH")


def require_puestos_read() -> Callable[[User], User]:
    def dependency(
        current_user: Annotated[User, Depends(get_current_user)],
        db: Annotated[Session, Depends(get_db)],
    ) -> User:
        if user_can_read_puestos(db, current_user):
            return current_user
        raise HTTPException(
            status_code=403,
            detail="Se requiere rol RRHH, permiso puestos.read o ser operador de Servicios Generales",
        )

    return dependency


def require_puestos_assign() -> Callable[[User], User]:
    def dependency(
        current_user: Annotated[User, Depends(get_current_user)],
        db: Annotated[Session, Depends(get_db)],
    ) -> User:
        if user_can_assign_puestos(db, current_user):
            return current_user
        raise HTTPException(
            status_code=403,
            detail="Se requiere rol RRHH o permiso puestos.assign para asignar puestos físicos",
        )

    return dependency
