from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.user import User
from src.services.role_service import get_roles_by_ids
from src.settings.security import hash_password


def list_users(db: Session) -> list[User]:
    return list(db.scalars(select(User).order_by(User.id)).unique().all())


def create_user(
    db: Session,
    *,
    username: str,
    email: str,
    password: str,
    full_name: str | None = None,
    is_active: bool = True,
    role_ids: list[int] | None = None,
) -> User:
    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(status_code=409, detail="El username ya existe")
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="El email ya existe")

    user = User(
        username=username,
        email=email,
        full_name=full_name,
        hashed_password=hash_password(password),
        is_active=is_active,
    )
    user.roles = get_roles_by_ids(db, role_ids or [])

    db.add(user)
    db.commit()
    db.refresh(user)
    return user
