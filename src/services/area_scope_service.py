from fastapi import HTTPException
from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import Empleado
from src.models.user import User


def get_user_area(db: Session, user: User) -> Area:
    if user.area_id is not None:
        area = db.get(Area, user.area_id)
        if area is None or not area.state:
            raise HTTPException(
                status_code=403,
                detail="Usuario no tiene un área asignada o el área está inactiva",
            )
        return area

    stmt = (
        select(Area)
        .join(Area.cargos)
        .join(Cargo.users)
        .where(and_(User.id == user.id, Area.state.is_(True)))
    )
    area = db.scalar(stmt)
    if area is None:
        raise HTTPException(
            status_code=403,
            detail="Usuario no tiene un área asignada o el área está inactiva",
        )
    return area


def get_area_employee_ids(db: Session, area_id: int) -> list[int]:
    stmt = (
        select(Empleado.id)
        .join(Cargo)
        .where(and_(Cargo.area_id == area_id, Cargo.state.is_(True)))
    )
    return list(db.scalars(stmt).all())


def get_user_area_employee_ids(db: Session, user: User) -> list[int]:
    area = get_user_area(db, user)
    return get_area_employee_ids(db, area.id)


def get_user_ids_for_employee_ids(db: Session, employee_ids: list[int]) -> list[int]:
    if not employee_ids:
        return []
    stmt = select(User.id).where(User.empleado_id.in_(employee_ids))
    return list(db.scalars(stmt).all())
