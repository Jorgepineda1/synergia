from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import require_roles
from src.schemas.role import RoleCreate, RoleRead, RoleUpdate
from src.services.role_service import create_role as create_role_service
from src.services.role_service import list_roles as list_roles_service
from src.services.role_service import get_role_by_id as get_role_by_id_service
from src.services.role_service import update_role as update_role_service
from src.services.role_service import delete_role as delete_role_service
from src.services.role_service import assign_role_to_user as assign_role_to_user_service
from src.settings.database import get_db


router = APIRouter()


@router.get("/all", response_model=Page[RoleRead])
def list_roles(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
    search: str | None = None,
    state: bool | None = None,
) -> Page[RoleRead]:
    return list_roles_service(db, state=state, search=search)
  
@router.get("/", response_model=Page[RoleRead])
def list_roles_active(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
    search: str | None = None,
) -> Page[RoleRead]:
    roles = list_roles_service(db, state=True, search=search)
    if not roles.items:
        raise HTTPException(status_code=404, detail="No se encontraron roles activos")
    return roles

@router.get("/{role_id}", response_model=RoleRead)
def get_role(
    role_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
) -> RoleRead:
    return get_role_by_id_service(db, role_id)

@router.post("/", response_model=RoleRead, status_code=201)
def create_role(
    payload: RoleCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> RoleRead:
    return create_role_service(db, payload.name, payload.description)

@router.put("/{role_id}", response_model=RoleRead)
def update_role(
    role_id: int,
    payload: RoleUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> RoleRead:
    return update_role_service(db, role_id, payload)

@router.delete("/{role_id}", status_code=204)
def delete_role(
    role_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return delete_role_service(db, role_id)  
  
@router.post("/assign/{role_id}/users/{user_id}", status_code=204)
def assign_role_to_user(
    role_id: int,
    user_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return assign_role_to_user_service(db, role_id, user_id)
