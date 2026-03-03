from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.user import User
from src.schemas.cargo import CargoCreate, CargoUpdate


CARGO_LOAD_OPTIONS = (
    selectinload(Cargo.area).selectinload(Area.gerencia),
)


def list_cargos_service(
    db: Session,
    *,
    area_ids: list[int] | None = None,
    gerencia_ids: list[int] | None = None,
    search: str | None = None,
    state: bool | None = None,
) -> Page[Cargo]:
    stmt = select(Cargo).options(*CARGO_LOAD_OPTIONS).order_by(Cargo.id)
    if area_ids:
        stmt = stmt.where(Cargo.area_id.in_(area_ids))
    if gerencia_ids:
        stmt = stmt.join(Cargo.area).where(Area.id_gerencia.in_(gerencia_ids))
    if search:
        stmt = stmt.where(Cargo.name.ilike(f"%{search.strip()}%"))
    if state is not None:
        stmt = stmt.where(Cargo.state == state)
    return paginate(db, stmt)


def get_cargo_by_id_service(db: Session, cargo_id: int, *, state: bool | None = None) -> Cargo:
    stmt = select(Cargo).options(*CARGO_LOAD_OPTIONS).where(Cargo.id == cargo_id)
    if state is not None:
        stmt = stmt.where(Cargo.state == state)
    cargo = db.scalar(stmt)
    if cargo is None:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")
    return cargo


def get_current_cargo_service(db: Session, *, user: User) -> Cargo:
    stmt = (
        select(Cargo)
        .options(*CARGO_LOAD_OPTIONS)
        .join(Cargo.users)
        .where(User.id == user.id, Cargo.state.is_(True))
    )
    cargo = db.scalar(stmt)
    if cargo is None:
        raise HTTPException(status_code=404, detail="El usuario no tiene un cargo asignado")
    return cargo


def create_cargo_service(db: Session, payload: CargoCreate) -> Cargo:
    if db.scalar(select(Cargo).where(Cargo.name == payload.name)):
        raise HTTPException(status_code=409, detail="El cargo ya existe")

    area = db.get(Area, payload.area_id)
    if area is None or not area.state:
        raise HTTPException(status_code=404, detail="Area no encontrada")

    cargo = Cargo(name=payload.name, description=payload.description, area_id=payload.area_id)
    db.add(cargo)
    db.commit()
    return get_cargo_by_id_service(db, cargo.id)


def update_cargo_service(db: Session, cargo_id: int, payload: CargoUpdate) -> Cargo:
    cargo = db.get(Cargo, cargo_id)
    if cargo is None:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    if payload.name is not None and payload.name != cargo.name:
        if db.scalar(select(Cargo).where(Cargo.name == payload.name, Cargo.id != cargo_id)):
            raise HTTPException(status_code=409, detail="El cargo ya existe")
        cargo.name = payload.name

    if payload.description is not None:
        cargo.description = payload.description

    if payload.area_id is not None:
        area = db.get(Area, payload.area_id)
        if area is None or not area.state:
            raise HTTPException(status_code=404, detail="Area no encontrada")
        cargo.area_id = payload.area_id

    if payload.state is not None:
        cargo.state = payload.state

    db.commit()
    return get_cargo_by_id_service(db, cargo.id)


def delete_cargo_service(db: Session, cargo_id: int) -> None:
    cargo = db.get(Cargo, cargo_id)
    if cargo is None:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")
    cargo.state = False
    db.commit()
