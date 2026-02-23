from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import require_roles
from src.schemas.role import RoleCreate, RoleRead
from src.services.role_service import create_role as create_role_service
from src.services.role_service import list_roles as list_roles_service
from src.settings.database import get_db


router = APIRouter()


@router.get("/", response_model=list[RoleRead])
def list_roles(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
) -> list[RoleRead]:
    return list_roles_service(db)


@router.post("/", response_model=RoleRead, status_code=201)
def create_role(
    payload: RoleCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> RoleRead:
    return create_role_service(db, payload.name, payload.description)
