from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.gerencia import Gerencia
from src.models.user import User
from src.schemas.area import AreaCreate, AreaUpdate


AREA_LOAD_OPTIONS = (
    selectinload(Area.gerencia),
)


def list_areas_service(
    db: Session,
    *,
    gerencia_ids: list[int] | None = None,
    search: str | None = None,
    state: bool | None = None,
) -> Page[Area]:
    stmt = select(Area).options(*AREA_LOAD_OPTIONS).order_by(Area.id)
    if gerencia_ids:
        stmt = stmt.where(Area.id_gerencia.in_(gerencia_ids))
    if search:
        stmt = stmt.where(Area.name.ilike(f"%{search.strip()}%"))
    if state is not None:
        stmt = stmt.where(Area.state == state)
    return paginate(db, stmt)


def get_area_by_id_service(db: Session, area_id: int, *, state: bool | None = None) -> Area:
    stmt = select(Area).options(*AREA_LOAD_OPTIONS).where(Area.id == area_id)
    if state is not None:
        stmt = stmt.where(Area.state == state)
    area = db.scalar(stmt)
    if area is None:
        raise HTTPException(status_code=404, detail="Area no encontrada")
    return area


def get_current_area_service(db: Session, *, user: User) -> Area:
    stmt = (
        select(Area)
        .options(*AREA_LOAD_OPTIONS)
        .join(Area.cargos)
        .join(Cargo.users)
        .where(User.id == user.id, Area.state.is_(True))
    )
    area = db.scalar(stmt)
    if area is None:
        raise HTTPException(status_code=404, detail="El usuario no tiene un area asignada")
    return area


def create_area_service(db: Session, payload: AreaCreate) -> Area:
    if db.scalar(select(Area).where(Area.name == payload.name)):
        raise HTTPException(status_code=409, detail="El area ya existe")

    gerencia = db.get(Gerencia, payload.gerencia_id)
    if gerencia is None or not gerencia.state:
        raise HTTPException(status_code=404, detail="Gerencia no encontrada")

    if payload.responsable_id is not None:
        _validate_responsable(db, payload.responsable_id)

    area = Area(
        name=payload.name,
        id_gerencia=payload.gerencia_id,
        id_responsable=payload.responsable_id,
    )
    db.add(area)
    db.commit()
    return get_area_by_id_service(db, area.id)


def update_area_service(db: Session, area_id: int, payload: AreaUpdate) -> Area:
    area = db.get(Area, area_id)
    if area is None:
        raise HTTPException(status_code=404, detail="Area no encontrada")

    if payload.name is not None and payload.name != area.name:
        if db.scalar(select(Area).where(Area.name == payload.name, Area.id != area_id)):
            raise HTTPException(status_code=409, detail="El area ya existe")
        area.name = payload.name

    if payload.gerencia_id is not None:
        gerencia = db.get(Gerencia, payload.gerencia_id)
        if gerencia is None or not gerencia.state:
            raise HTTPException(status_code=404, detail="Gerencia no encontrada")
        area.id_gerencia = payload.gerencia_id

    if payload.responsable_id is not None:
        _validate_responsable(db, payload.responsable_id, area_id=area_id)
        area.id_responsable = payload.responsable_id

    if payload.state is not None:
        area.state = payload.state

    db.commit()
    return get_area_by_id_service(db, area.id)


def delete_area_service(db: Session, area_id: int) -> None:
    area = db.get(Area, area_id)
    if area is None:
        raise HTTPException(status_code=404, detail="Area no encontrada")
    area.state = False
    db.commit()


def _validate_responsable(db: Session, responsable_id: int, *, area_id: int | None = None) -> None:
    user = db.get(User, responsable_id)
    if user is None or not user.state:
        raise HTTPException(status_code=404, detail="Usuario responsable no encontrado")

    stmt = select(Area).where(Area.id_responsable == responsable_id)
    if area_id is not None:
        stmt = stmt.where(Area.id != area_id)
    if db.scalar(stmt):
        raise HTTPException(status_code=409, detail="El usuario ya es responsable de otra area")
