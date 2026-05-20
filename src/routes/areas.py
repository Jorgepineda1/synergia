from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import get_current_user, require_roles
from src.models.user import User
from src.schemas.area import AreaCreate, AreaRead, AreaUpdate
from src.services.area_service import (
    create_area_service,
    delete_area_service,
    get_area_by_id_service,
    get_current_area_service,
    list_areas_service,
    update_area_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/current", response_model=AreaRead)
def get_current_area(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> AreaRead:
    return get_current_area_service(db, user=current_user)


@router.get("/all", response_model=Page[AreaRead])
def list_areas(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
    state: bool | None = None,
) -> Page[AreaRead]:
    areas = list_areas_service(db, gerencia_ids=gerencia_ids, search=search, state=state)
    if not areas.items:
        raise HTTPException(status_code=404, detail="No se encontraron areas")
    return areas


@router.get("/", response_model=Page[AreaRead])
def list_areas_active(
    db: Annotated[Session, Depends(get_db)],
    # Allow JEFE_INMEDIATO to list areas so jefe-area UI can populate selectors
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH", "OPERADOR_AREA", "JEFE_INMEDIATO"))],
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
) -> Page[AreaRead]:
    areas = list_areas_service(db, gerencia_ids=gerencia_ids, search=search, state=True)
    if not areas.items:
        raise HTTPException(status_code=404, detail="No se encontraron areas activas")
    return areas


@router.get("/{area_id}", response_model=AreaRead)
def get_area(
    area_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
) -> AreaRead:
    return get_area_by_id_service(db, area_id)


@router.post("/", response_model=AreaRead, status_code=201)
def create_area(
    payload: AreaCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> AreaRead:
    return create_area_service(db, payload)


@router.put("/{area_id}", response_model=AreaRead)
def update_area(
    area_id: int,
    payload: AreaUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> AreaRead:
    return update_area_service(db, area_id, payload)


@router.delete("/{area_id}", status_code=204)
def delete_area(
    area_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
) -> None:
    return delete_area_service(db, area_id)
