from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.cargos import Cargo
from src.models.user import User
from src.services.role_service import get_role_by_id
from src.settings.security import hash_password


def list_users(db: Session) -> list[User]:
    return list(db.scalars(select(User).order_by(User.id)).unique().all())


def create_user(
    db: Session,
    *,
    username: str,
    email: str,
    password: str,
    full_name: str,
    is_active: bool = True,
    role_id: int,
    cargo_id: int,
) -> User:
    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(status_code=409, detail="El username ya existe")
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="El email ya existe")

    cargo = db.scalar(select(Cargo).where(Cargo.id == cargo_id))
    if cargo is None:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    user = User(
        username=username,
        email=email,
        full_name=full_name,
        hashed_password=hash_password(password),
        is_active=is_active,
        role=get_role_by_id(db, role_id),
        cargo=cargo,
    )

    db.add(user)
    db.commit()
    db.refresh(user)
    return user
