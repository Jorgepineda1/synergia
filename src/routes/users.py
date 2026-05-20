from typing import Annotated

from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import get_current_user, require_roles
from src.schemas.user import UserCreate, UserRead, UserUpdate
from src.services.user_service import create_user as create_user_service
from src.services.user_service import get_user_by_id
from src.services.user_service import list_users_service
from src.services.user_service import reactivate_user as reactivate_user_service
from src.services.user_service import update_user as update_user_service
from src.services.user_service import delete_user as delete_user_service
from src.settings.database import get_db


router = APIRouter()


@router.get("/me", response_model=UserRead)
def current_profile(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user


@router.get("/all", response_model=Page[UserRead])
def list_users(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    role_ids: Annotated[list[int] | None, Query()] = None,
    cargo_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
    state: bool | None = None,
    is_active: bool | None = None,
) -> Page[UserRead]:
    users = list_users_service(
        db,
        area_ids=area_ids,
        role_ids=role_ids,
        cargo_ids=cargo_ids,
        gerencia_ids=gerencia_ids,
        search=search,
        state=state,
        is_active=is_active,
    )
    if not users.items:
        raise HTTPException(status_code=404, detail="No se encontraron usuarios")
    return users


@router.get("/", response_model=Page[UserRead])
def list_users_active(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    role_ids: Annotated[list[int] | None, Query()] = None,
    cargo_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
) -> Page[UserRead]:
    users = list_users_service(
        db,
        area_ids=area_ids,
        role_ids=role_ids,
        cargo_ids=cargo_ids,
        gerencia_ids=gerencia_ids,
        search=search,
        state=True,
        is_active=True,
    )
    if not users.items:
        raise HTTPException(status_code=404, detail="No se encontraron usuarios activos")
    return users


@router.get("/{user_id}", response_model=UserRead)
def get_user(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> UserRead:
    return get_user_by_id(db, user_id)


@router.post("/", response_model=UserRead, status_code=201)
def create_user(
    payload: UserCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> UserRead:
    new_user = create_user_service(
        db,
        username=payload.username,
        email=payload.email,
        password=payload.password,
        full_name=payload.full_name,
        is_active=payload.is_active,
        role_id=payload.role_id,
        cargo_id=payload.cargo_id,
        empleado_id=payload.empleado_id,
        tipo_documento=payload.tipo_documento,
        numero_documento=payload.numero_documento,
        jefe_id=payload.jefe_id,
    )
    return new_user
    
@router.put("/{user_id}", response_model=UserRead)
def update_user(
    user_id: int,
    payload: UserUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> UserRead:
    role_name = current_user.role.name if current_user.role else None
    if role_name != "ROOT" and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Solo ROOT o el propio usuario pueden actualizar este recurso")

    if current_user.id == user_id and payload.is_active is False:
        raise HTTPException(status_code=400, detail="El usuario no puede desactivarse a si mismo")

    if role_name != "ROOT" and any(
        value is not None
        for value in (
            payload.role_id,
            payload.cargo_id,
            payload.empleado_id,
            payload.tipo_documento,
            payload.numero_documento,
            payload.jefe_id,
        )
    ):
        raise HTTPException(
            status_code=403,
            detail="Solo ROOT puede cambiar rol, cargo o asociación laboral del usuario",
        )

    return update_user_service(db, user_id=user_id, user_payload=payload)

@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="El usuario no puede eliminarse a si mismo")
    return delete_user_service(db, user_id=user_id)


@router.post("/{user_id}/reactivate", response_model=UserRead)
def reactivate_user(
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT"))],
) -> UserRead:
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="El usuario actual no requiere reactivacion")
    return reactivate_user_service(db, user_id=user_id)
