from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import get_current_user, require_roles
from src.schemas.user import UserCreate, UserRead
from src.services.user_service import create_user as create_user_service
from src.services.user_service import list_users as list_users_service
from src.settings.database import get_db


router = APIRouter()


@router.get("/me", response_model=UserRead)
def current_profile(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user


@router.get("/", response_model=list[UserRead])
def list_users(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
) -> list[UserRead]:
    return list_users_service(db)


@router.post("/", response_model=UserRead, status_code=201)
def create_user(
    payload: UserCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> UserRead:
    return create_user_service(
        db,
        username=payload.username,
        email=payload.email,
        password=payload.password,
        full_name=payload.full_name,
        is_active=payload.is_active,
        role_id=payload.role_id,
        cargo_id=payload.cargo_id,
    )
