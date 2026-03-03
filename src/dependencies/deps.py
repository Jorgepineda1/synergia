from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.user import User
from src.settings.database import get_db
from src.settings.security import unauthorized_exception, verify_password


basic_security = HTTPBasic(auto_error=False)


def get_current_user(
    credentials: Annotated[HTTPBasicCredentials | None, Depends(basic_security)],
    db: Annotated[Session, Depends(get_db)],
) -> User:
    if credentials is None:
        raise unauthorized_exception("Debes autenticarte con Basic Auth")

    stmt = (
        select(User)
        .options(
            selectinload(User.role),
            selectinload(User.cargo).selectinload(Cargo.area).selectinload(Area.gerencia),
        )
        .where(User.username == credentials.username)
    )
    user = db.scalar(stmt)
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise unauthorized_exception()
    if not user.state:
        raise HTTPException(status_code=403, detail="Usuario eliminado")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")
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
