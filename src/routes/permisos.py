from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import get_current_user, require_roles
from src.models.user import User
from src.schemas.permiso import PermisoCreate, PermisoRead, PermisoUpdate
from src.services.permiso_service import (
    create_permiso_service,
    delete_permiso_service,
    get_permiso_service,
    get_permisos_by_user_id,
    list_permisos_service,
    update_permiso_service,
)
from src.settings.database import get_db

router = APIRouter()


@router.get("/current", response_model=Page[PermisoRead])
def get_current_user_permisos(
  db: Annotated[Session, Depends(get_db)],
  current_user: Annotated[User, Depends(get_current_user)],
) -> Page[PermisoRead]:
    return get_permisos_by_user_id(db, user_id=current_user.id)


@router.get("/all", response_model=Page[PermisoRead])
def list_permisos(
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
  role_ids: Annotated[list[int] | None, Query()] = None,
  search: str | None = None,
  state: bool | None = None,
) -> Page[PermisoRead]:
    return list_permisos_service(db, role_ids=role_ids, search=search, state=state)


@router.get("/", response_model=Page[PermisoRead])
def list_permisos_active(
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
  role_ids: Annotated[list[int] | None, Query()] = None,
  search: str | None = None,
) -> Page[PermisoRead]:
    return list_permisos_service(db, role_ids=role_ids, search=search, state=True)


@router.get("/{permiso_id}", response_model=PermisoRead)
def get_permiso(
  permiso_id: int,
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> PermisoRead:
    return get_permiso_service(db, permiso_id)


@router.post("/", response_model=PermisoRead, status_code=201)
def create_permiso(
  db: Annotated[Session, Depends(get_db)],
  payload: PermisoCreate,
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> PermisoRead:
    return create_permiso_service(db, payload)


@router.put("/{permiso_id}", response_model=PermisoRead)
def update_permiso(
  permiso_id: int,
  db: Annotated[Session, Depends(get_db)],
  payload: PermisoUpdate,
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> PermisoRead:
    return update_permiso_service(db, permiso_id, payload)


@router.delete("/{permiso_id}", status_code=204)
def delete_permiso(
  permiso_id: int,
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return delete_permiso_service(db, permiso_id)
