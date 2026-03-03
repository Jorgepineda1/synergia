from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.user import User
from src.schemas.user import UserUpdate
from src.services.role_service import get_role_by_id
from src.settings.security import hash_password


USER_LOAD_OPTIONS = (
    selectinload(User.role),
    selectinload(User.cargo).selectinload(Cargo.area).selectinload(Area.gerencia),
)


def list_users_service(
    db: Session,
    *,
    area_ids: list[int] | None = None,
    role_ids: list[int] | None = None,
    cargo_ids: list[int] | None = None,
    gerencia_ids: list[int] | None = None,
    state: bool | None = None,
    is_active: bool | None = None,
    search: str | None = None,
) -> Page[User]:
    stmt = select(User).options(*USER_LOAD_OPTIONS).order_by(User.id)
    if area_ids or gerencia_ids:
        stmt = stmt.join(User.cargo)
    if area_ids:
        stmt = stmt.where(Cargo.area_id.in_(area_ids))
    if role_ids:
        stmt = stmt.where(User.role_id.in_(role_ids))
    if cargo_ids:
        stmt = stmt.where(User.cargo_id.in_(cargo_ids))
    if gerencia_ids:
        stmt = stmt.join(Cargo.area).where(Area.id_gerencia.in_(gerencia_ids))
    if state is not None:
        stmt = stmt.where(User.state == state)
    if is_active is not None:
        stmt = stmt.where(User.is_active == is_active)
    if search:
        stmt = stmt.where(User.full_name.ilike(f"%{search.strip()}%"))
    return paginate(db, stmt)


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
    return get_user_by_id(db, user.id)
  
def update_user(
    db: Session,
    *,
    user_id: int,
    user_payload: UserUpdate
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if user_payload.username and user_payload.username != user.username:
        if db.scalar(select(User).where(User.username == user_payload.username)):
            raise HTTPException(status_code=409, detail="El username ya existe")
        user.username = user_payload.username

    if user_payload.email and user_payload.email != user.email:
        if db.scalar(select(User).where(User.email == user_payload.email)):
            raise HTTPException(status_code=409, detail="El email ya existe")
        user.email = user_payload.email

    if user_payload.full_name is not None:
        user.full_name = user_payload.full_name

    if user_payload.is_active is not None:
        user.is_active = user_payload.is_active

    if user_payload.password is not None:
        user.hashed_password = hash_password(user_payload.password)

    if user_payload.role_id is not None:
        role = get_role_by_id(db, user_payload.role_id)
        if role is None:
            raise HTTPException(status_code=404, detail="Rol no encontrado")
        user.role = role

    if user_payload.cargo_id is not None:
        cargo = db.scalar(select(Cargo).where(Cargo.id == user_payload.cargo_id))
        if cargo is None:
            raise HTTPException(status_code=404, detail="Cargo no encontrado")
        user.cargo = cargo

    db.commit()
    return get_user_by_id(db, user.id)


def delete_user(db: Session, *, user_id: int) -> None:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.state = False
    user.is_active = False
    db.commit()


def reactivate_user(db: Session, *, user_id: int) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    user.state = True
    user.is_active = True
    db.commit()
    return get_user_by_id(db, user.id)


def get_user_by_id(db: Session, user_id: int) -> User:
    stmt = select(User).options(*USER_LOAD_OPTIONS).where(User.id == user_id)
    user = db.scalar(stmt)
    if user is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user
