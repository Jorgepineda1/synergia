from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.plantilla_onboarding import (
    PlantillaItemCreate,
    PlantillaItemUpdate,
    PlantillaOnboardingCreate,
    PlantillaOnboardingRead,
    PlantillaOnboardingUpdate,
)
from src.services.plantilla_onboarding_service import (
    add_plantilla_item_service,
    create_plantilla_service,
    delete_plantilla_item_service,
    delete_plantilla_service,
    get_plantilla_service,
    list_plantillas_service,
    update_plantilla_item_service,
    update_plantilla_service,
)
from src.settings.database import get_db


router = APIRouter()
PLANTILLA_ROLES = ("ROOT", "RRHH", "JEFE_INMEDIATO")


@router.get("/", response_model=Page[PlantillaOnboardingRead])
def list_plantillas_onboarding(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
    cargo_id: int | None = Query(None),
    activa: bool | None = Query(None),
) -> Page[PlantillaOnboardingRead]:
    return list_plantillas_service(db, cargo_id=cargo_id, activa=activa)


@router.get("/{plantilla_id}", response_model=PlantillaOnboardingRead)
def get_plantilla_onboarding(
    plantilla_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return get_plantilla_service(db, plantilla_id)


@router.post("/", response_model=PlantillaOnboardingRead, status_code=201)
def create_plantilla_onboarding(
    payload: PlantillaOnboardingCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return create_plantilla_service(db, payload)


@router.put("/{plantilla_id}", response_model=PlantillaOnboardingRead)
def update_plantilla_onboarding(
    plantilla_id: int,
    payload: PlantillaOnboardingUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return update_plantilla_service(db, plantilla_id, payload)


@router.delete("/{plantilla_id}", status_code=204)
def delete_plantilla_onboarding(
    plantilla_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> None:
    return delete_plantilla_service(db, plantilla_id)


@router.post("/{plantilla_id}/items", response_model=PlantillaOnboardingRead, status_code=201)
def add_plantilla_item(
    plantilla_id: int,
    payload: PlantillaItemCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return add_plantilla_item_service(db, plantilla_id, payload)


@router.put("/{plantilla_id}/items/{plantilla_item_id}", response_model=PlantillaOnboardingRead)
def update_plantilla_item(
    plantilla_id: int,
    plantilla_item_id: int,
    payload: PlantillaItemUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return update_plantilla_item_service(db, plantilla_id, plantilla_item_id, payload)


@router.delete("/{plantilla_id}/items/{plantilla_item_id}", response_model=PlantillaOnboardingRead)
def delete_plantilla_item(
    plantilla_id: int,
    plantilla_item_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles(*PLANTILLA_ROLES))],
) -> PlantillaOnboardingRead:
    return delete_plantilla_item_service(db, plantilla_id, plantilla_item_id)
