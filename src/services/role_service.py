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


def get_role_by_id(db: Session, role_id: int) -> Role:
    role = db.scalar(select(Role).where(Role.id == role_id))
    if role is None:
        raise HTTPException(status_code=400, detail="El role_id no existe")
    return role
