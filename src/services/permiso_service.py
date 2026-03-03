from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.permiso import Permiso
from src.models.role import Role
from src.models.user import User
from src.schemas.permiso import PermisoCreate, PermisoUpdate


def list_permisos_service(
    db: Session,
    *,
    role_ids: list[int] | None = None,
    search: str | None = None,
    state: bool | None = None,
) -> Page[Permiso]:
    stmt = select(Permiso).options(selectinload(Permiso.roles)).order_by(Permiso.id)
    if role_ids:
        stmt = stmt.where(Permiso.roles.any(Role.id.in_(role_ids)))
    if search:
        stmt = stmt.where(Permiso.name.ilike(f"%{search.strip()}%"))
    if state is not None:
        stmt = stmt.where(Permiso.state == state)
    return paginate(db, stmt)


def get_permiso_service(db: Session, permiso_id: int) -> Permiso:
    permiso = db.get(Permiso, permiso_id)
    if permiso is None:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")
    return permiso


def get_permisos_by_user_id(db: Session, user_id: int) -> Page[Permiso]:
    stmt = (
        select(Permiso)
        .join(Permiso.roles)
        .join(Role.users)
        .where(User.id == user_id, Permiso.state.is_(True))
        .distinct()
        .order_by(Permiso.id)
    )
    return paginate(db, stmt)


def create_permiso_service(db: Session, payload: PermisoCreate) -> Permiso:
    if db.scalar(select(Permiso).where(Permiso.name == payload.name)):
        raise HTTPException(status_code=409, detail="El permiso ya existe")

    permiso = Permiso(name=payload.name, description=payload.description)
    db.add(permiso)
    db.commit()
    db.refresh(permiso)
    return permiso


def delete_permiso_service(db: Session, permiso_id: int) -> None:
    permiso = db.get(Permiso, permiso_id)
    if permiso is None:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")
    permiso.state = False
    db.commit()


def update_permiso_service(db: Session, permiso_id: int, payload: PermisoUpdate) -> Permiso:
    permiso = db.get(Permiso, permiso_id)
    if permiso is None:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")

    if payload.name is not None and payload.name != permiso.name:
        if db.scalar(select(Permiso).where(Permiso.name == payload.name, Permiso.id != permiso_id)):
            raise HTTPException(status_code=409, detail="El permiso ya existe")
        permiso.name = payload.name

    if payload.description is not None:
        permiso.description = payload.description

    if payload.state is not None:
        permiso.state = payload.state

    db.commit()
    db.refresh(permiso)
    return permiso
