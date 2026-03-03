from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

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
    stmt = select(User).options(selectinload(User.role)).where(User.username == username)
    user = db.scalar(stmt)
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Usuario o contraseña inválidos")
    if not user.state:
        raise HTTPException(status_code=403, detail="Usuario eliminado")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")
    return user
