from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.gerencia import Gerencia
from src.schemas.gerencia import GerenciaCreate, GerenciaUpdate


def list_gerencias_service(
    db: Session,
    *,
    state: bool | None = None,
    search: str | None = None,
) -> Page[Gerencia]:
    stmt = select(Gerencia).order_by(Gerencia.id)
    if search:
        stmt = stmt.where(Gerencia.name.ilike(f"%{search.strip()}%"))
    if state is not None:
        stmt = stmt.where(Gerencia.state == state)
    return paginate(db, stmt)


def get_gerencia_by_id(db: Session, gerencia_id: int, *, state: bool | None = None) -> Gerencia:
    stmt = select(Gerencia).where(Gerencia.id == gerencia_id)
    if state is not None:
        stmt = stmt.where(Gerencia.state == state)
    gerencia = db.scalar(stmt)
    if gerencia is None:
        raise HTTPException(status_code=404, detail="Gerencia no encontrada")
    return gerencia


def create_gerencia_service(db: Session, payload: GerenciaCreate) -> Gerencia:
    if db.scalar(select(Gerencia).where(Gerencia.name == payload.name)):
        raise HTTPException(status_code=409, detail="La gerencia ya existe")

    gerencia = Gerencia(name=payload.name, description=payload.description)
    db.add(gerencia)
    db.commit()
    db.refresh(gerencia)
    return gerencia


def update_gerencia_service(db: Session, gerencia_id: int, payload: GerenciaUpdate) -> Gerencia:
    gerencia = db.get(Gerencia, gerencia_id)
    if gerencia is None:
        raise HTTPException(status_code=404, detail="Gerencia no encontrada")

    if payload.name is not None and payload.name != gerencia.name:
        if db.scalar(select(Gerencia).where(Gerencia.name == payload.name, Gerencia.id != gerencia_id)):
            raise HTTPException(status_code=409, detail="La gerencia ya existe")
        gerencia.name = payload.name

    if payload.description is not None:
        gerencia.description = payload.description

    if payload.state is not None:
        gerencia.state = payload.state

    db.commit()
    db.refresh(gerencia)
    return gerencia


def delete_gerencia_service(db: Session, gerencia_id: int) -> None:
    gerencia = db.get(Gerencia, gerencia_id)
    if gerencia is None:
        raise HTTPException(status_code=404, detail="Gerencia no encontrada")
    gerencia.state = False
    db.commit()
