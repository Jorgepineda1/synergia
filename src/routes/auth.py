from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import get_current_user
from src.schemas.auth import LoginRequest, LoginResponse
from src.schemas.user import UserPublic
from src.services.auth_service import login_user, to_public_user
from src.settings.database import get_db


router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    user = login_user(db, payload.username, payload.password)

    return LoginResponse(
        message="Login válido. Usa Basic Auth para endpoints protegidos (sin JWT en Sprint 1).",
        user=to_public_user(user),
    )


@router.get("/me", response_model=UserPublic)
def me(current_user: Annotated[User, Depends(get_current_user)]) -> UserPublic:
    return to_public_user(current_user)
