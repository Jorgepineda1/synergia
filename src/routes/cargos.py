from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import get_current_user, require_roles
from src.models.user import User
from src.schemas.cargo import CargoCreate, CargoRead, CargoUpdate
from src.services.cargo_service import (
    create_cargo_service,
    delete_cargo_service,
    get_cargo_by_id_service,
    get_current_cargo_service,
    list_cargos_service,
    update_cargo_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/current", response_model=CargoRead)
def get_current_cargo(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> CargoRead:
    return get_current_cargo_service(db, user=current_user)


@router.get("/all", response_model=Page[CargoRead])
def list_cargos(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
    state: bool | None = None,
) -> Page[CargoRead]:
    cargos = list_cargos_service(
        db,
        area_ids=area_ids,
        gerencia_ids=gerencia_ids,
        search=search,
        state=state,
    )
    if not cargos.items:
        raise HTTPException(status_code=404, detail="No se encontraron cargos")
    return cargos


@router.get("/", response_model=Page[CargoRead])
def list_cargos_active(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
) -> Page[CargoRead]:
    cargos = list_cargos_service(
        db,
        area_ids=area_ids,
        gerencia_ids=gerencia_ids,
        search=search,
        state=True,
    )
    if not cargos.items:
        raise HTTPException(status_code=404, detail="No se encontraron cargos activos")
    return cargos


@router.get("/{cargo_id}", response_model=CargoRead)
def get_cargo(
    cargo_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH_ADMIN"))],
) -> CargoRead:
    return get_cargo_by_id_service(db, cargo_id)


@router.post("/", response_model=CargoRead, status_code=201)
def create_cargo(
    payload: CargoCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> CargoRead:
    return create_cargo_service(db, payload)


@router.put("/{cargo_id}", response_model=CargoRead)
def update_cargo(
    cargo_id: int,
    payload: CargoUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> CargoRead:
    return update_cargo_service(db, cargo_id, payload)


@router.delete("/{cargo_id}", status_code=204)
def delete_cargo(
    cargo_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return delete_cargo_service(db, cargo_id)
