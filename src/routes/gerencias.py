from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import require_roles
from src.schemas.gerencia import GerenciaCreate, GerenciaRead, GerenciaUpdate
from src.services.gerencia_service import (
    create_gerencia_service,
    delete_gerencia_service,
    get_gerencia_by_id,
    list_gerencias_service,
    update_gerencia_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/all", response_model=Page[GerenciaRead])
def list_gerencias(
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
  state: bool | None = None,
  search: str | None = None,
) -> Page[GerenciaRead]:
    gerencias = list_gerencias_service(db, state=state, search=search)
    if not gerencias.items:
        raise HTTPException(status_code=404, detail="No se encontraron gerencias")
    return gerencias


@router.get("/", response_model=Page[GerenciaRead])
def list_gerencias_active(
  db: Annotated[Session, Depends(get_db)],
  search: str | None = None,
) -> Page[GerenciaRead]:
    gerencias = list_gerencias_service(db, state=True, search=search)
    if not gerencias.items:
        raise HTTPException(status_code=404, detail="No se encontraron gerencias activas")
    return gerencias
  

@router.get("/{gerencia_id}", response_model=GerenciaRead)
def get_gerencia(
  gerencia_id: int,
  db: Annotated[Session, Depends(get_db)],
  state: bool | None = None,
) -> GerenciaRead:
    return get_gerencia_by_id(db, gerencia_id, state=state)


@router.post("/", response_model=GerenciaRead, status_code=201)
def create_gerencia(
  payload: GerenciaCreate,
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> GerenciaRead:
    return create_gerencia_service(db, payload)


@router.put("/{gerencia_id}", response_model=GerenciaRead)
def update_gerencia(
  gerencia_id: int,
  payload: GerenciaUpdate,
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> GerenciaRead:
    return update_gerencia_service(db, gerencia_id, payload)


@router.delete("/{gerencia_id}", status_code=204)
def delete_gerencia(
  gerencia_id: int,
  db: Annotated[Session, Depends(get_db)],
  _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return delete_gerencia_service(db, gerencia_id)
