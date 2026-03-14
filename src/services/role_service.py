from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.models.permiso import Permiso
from src.models.role import Role
from src.models.user import User
from src.schemas.role import RoleUpdate


def list_roles(
    db: Session,
    *,
    state: bool | None,
    search: str | None = None,
) -> Page[Role]:
    query = select(Role).order_by(Role.id)
    if search:
        normalized_search = f"%{search.strip().lower()}%"
        query = query.where(func.lower(Role.name).like(normalized_search))
    if state is not None:
        query = query.where(Role.state == state)
    return paginate(db, query)


def create_role(db: Session, name: str, description: str | None = None) -> Role:
    normalized_name = name.upper()
    if db.scalar(select(Role).where(Role.name == normalized_name)):
        raise HTTPException(status_code=409, detail="El rol ya existe")

    role = Role(name=normalized_name, description=description)
    db.add(role)
    db.commit()
    db.refresh(role)
    return role


def get_role_by_id(db: Session, role_id: int) -> Role:
    role = db.scalar(select(Role).where(Role.id == role_id))
    if role is None:
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    return role


def update_role(db: Session, role_id: int, payload: RoleUpdate) -> Role:
    role = db.get(Role, role_id)
    if role is None:
        raise HTTPException(status_code=404, detail="Rol no encontrado")

    if payload.name is not None:
        normalized_name = payload.name.upper()
        existing_role = db.scalar(select(Role).where(Role.name == normalized_name, Role.id != role_id))
        if existing_role:
            raise HTTPException(status_code=409, detail="El nombre del rol ya existe")
        role.name = normalized_name

    if payload.description is not None:
        role.description = payload.description

    if payload.state is not None:
        role.state = payload.state

    if payload.permission_ids is not None:
        permission_ids = list(dict.fromkeys(payload.permission_ids))
        permisos = []
        if permission_ids:
            permisos = list(db.scalars(select(Permiso).where(Permiso.id.in_(permission_ids))))
            found_permission_ids = {permiso.id for permiso in permisos}
            missing_permission_ids = [permission_id for permission_id in permission_ids if permission_id not in found_permission_ids]
            if missing_permission_ids:
                raise HTTPException(
                    status_code=404,
                    detail=f"Permisos no encontrados: {', '.join(map(str, missing_permission_ids))}",
                )
        role.permisos = permisos

    db.commit()
    db.refresh(role)
    return role
  

def delete_role(db: Session, role_id: int) -> None:
    role = db.get(Role, role_id)
    if role is None:
        raise HTTPException(status_code=404, detail="Rol no encontrado")

    role.state = False
    db.commit()
    
def assign_role_to_user(db: Session, role_id: int, user_id: int) -> None:
    role = db.get(Role, role_id)
    if role is None:
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    user.role_id = role_id
    db.commit()
