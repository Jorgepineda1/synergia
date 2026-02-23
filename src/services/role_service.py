from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.role import Role


def list_roles(db: Session) -> list[Role]:
    return list(db.scalars(select(Role).order_by(Role.id)).all())


def create_role(db: Session, name: str, description: str | None = None) -> Role:
    normalized_name = name.upper()
    if db.scalar(select(Role).where(Role.name == normalized_name)):
        raise HTTPException(status_code=409, detail="El rol ya existe")

    role = Role(name=normalized_name, description=description)
    db.add(role)
    db.commit()
    db.refresh(role)
    return role


def get_roles_by_ids(db: Session, role_ids: list[int]) -> list[Role]:
    if not role_ids:
        return []

    roles = list(db.scalars(select(Role).where(Role.id.in_(role_ids))).all())
    if len(roles) != len(set(role_ids)):
        raise HTTPException(status_code=400, detail="Uno o más role_ids no existen")
    return roles
