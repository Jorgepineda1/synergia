from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.user import User
from src.schemas.user import UserPublic
from src.settings.security import verify_password


def to_public_user(user: User) -> UserPublic:
    return UserPublic(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        role=user.role.name if user.role else None,
    )


def login_user(db: Session, username: str, password: str) -> User:
    user = db.scalar(select(User).where(User.username == username))
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Usuario o contraseña inválidos")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")
    return user
