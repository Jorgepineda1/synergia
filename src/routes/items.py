from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.item import ItemCreate, ItemRead, ItemUpdate
from src.services.item_service import (
    create_item_service,
    delete_item_service,
    get_item_service,
    list_items_service,
    update_item_service,
)
from src.settings.database import get_db


router = APIRouter()
ITEM_READ_ROLES = ("ROOT", "RRHH", "OPERADOR_AREA", "JEFE_INMEDIATO")
ITEM_WRITE_ROLES = ("ROOT", "RRHH", "JEFE_INMEDIATO")


@router.get("/", response_model=Page[ItemRead])
def list_items(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*ITEM_READ_ROLES))],
    area_id: int | None = Query(None),
    tipo_item: str | None = Query(None),
    search: str | None = Query(None),
    activo: bool | None = Query(True),
) -> Page[ItemRead]:
    return list_items_service(
        db,
        area_id=area_id,
        tipo_item=tipo_item,
        search=search,
        activo=activo,
    )


@router.get("/{item_id}", response_model=ItemRead)
def get_item(
    item_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*ITEM_READ_ROLES))],
) -> ItemRead:
    return get_item_service(db, item_id)


@router.post("/", response_model=ItemRead, status_code=201)
def create_item(
    payload: ItemCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*ITEM_WRITE_ROLES))],
) -> ItemRead:
    return create_item_service(db, payload)


@router.put("/{item_id}", response_model=ItemRead)
def update_item(
    item_id: int,
    payload: ItemUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*ITEM_WRITE_ROLES))],
) -> ItemRead:
    return update_item_service(db, item_id, payload)


@router.delete("/{item_id}", status_code=204)
def delete_item(
    item_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*ITEM_WRITE_ROLES))],
) -> None:
    return delete_item_service(db, item_id)
