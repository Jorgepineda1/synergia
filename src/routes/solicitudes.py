from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.solicitud import HistoriaSolicitudRead, SolicitudCreate, SolicitudEstadoUpdate, SolicitudRead
from src.schemas.solicitud import (
    SolicitudItemCreate,
    SolicitudItemEstadoUpdate,
    SolicitudItemRead,
    SolicitudItemUpdate,
)
from src.services.solicitud_service import (
    add_solicitud_item_area_service,
    create_area_solicitud_service,
    delete_solicitud_item_area_service,
    get_solicitud_item_area_service,
    get_solicitud_area_service,
    list_historial_solicitud_service,
    list_solicitud_items_area_service,
    list_solicitudes_proceso_service,
    list_solicitudes_area_service,
    update_solicitud_item_estado_service,
    update_solicitud_item_area_service,
    update_solicitud_estado_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/area", response_model=Page[SolicitudRead])
def list_solicitudes_area(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
    estado: str | None = Query(None, description="Filtrar por estado"),
    search: str | None = Query(None, description="Buscar por código o descripción"),
) -> Page[SolicitudRead]:
    return list_solicitudes_area_service(db, current_user, estado=estado, search=search)


@router.post("/area", response_model=SolicitudRead, status_code=201)
def create_solicitud_area(
    payload: SolicitudCreate,
    db: Annotated[Session, Depends(get_db)],
    # Allow both OPERADOR_AREA and JEFE_INMEDIATO to create area solicitudes
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA", "JEFE_INMEDIATO"))],
) -> SolicitudRead:
    return create_area_solicitud_service(db, current_user, payload)


@router.get("/proceso/{proceso_id}", response_model=Page[SolicitudRead])
def list_solicitudes_proceso(
    proceso_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
    estado: str | None = Query(None, description="Filtrar por estado"),
) -> Page[SolicitudRead]:
    return list_solicitudes_proceso_service(db, proceso_id, estado=estado)


@router.get("/area/{solicitud_id}", response_model=SolicitudRead)
def get_solicitud_area(
    solicitud_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> SolicitudRead:
    return get_solicitud_area_service(db, current_user, solicitud_id)


@router.patch("/area/{solicitud_id}/estado", response_model=SolicitudRead)
def update_solicitud_estado_area(
    solicitud_id: int,
    payload: SolicitudEstadoUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> SolicitudRead:
    return update_solicitud_estado_service(
        db,
        current_user,
        solicitud_id,
        estado=payload.estado,
        observacion=payload.observacion,
        usuario_id=payload.usuario_id,
        activos=payload.activos,
    )


@router.get("/area/{solicitud_id}/items", response_model=list[SolicitudItemRead])
def list_solicitud_items_area(
    solicitud_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA", "JEFE_INMEDIATO"))],
) -> list[SolicitudItemRead]:
    return list_solicitud_items_area_service(db, current_user, solicitud_id)


@router.post("/area/{solicitud_id}/items", response_model=SolicitudItemRead, status_code=201)
def add_solicitud_item_area(
    solicitud_id: int,
    payload: SolicitudItemCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA", "JEFE_INMEDIATO"))],
) -> SolicitudItemRead:
    return add_solicitud_item_area_service(db, current_user, solicitud_id, payload)


@router.get("/items/{solicitud_item_id}", response_model=SolicitudItemRead)
def get_solicitud_item_area(
    solicitud_item_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> SolicitudItemRead:
    return get_solicitud_item_area_service(db, current_user, solicitud_item_id)


@router.put("/items/{solicitud_item_id}", response_model=SolicitudItemRead)
def update_solicitud_item_area(
    solicitud_item_id: int,
    payload: SolicitudItemUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> SolicitudItemRead:
    return update_solicitud_item_area_service(db, current_user, solicitud_item_id, payload)


@router.patch("/items/{solicitud_item_id}/estado", response_model=SolicitudItemRead)
def update_solicitud_item_estado(
    solicitud_item_id: int,
    payload: SolicitudItemEstadoUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> SolicitudItemRead:
    return update_solicitud_item_estado_service(
        db,
        current_user,
        solicitud_item_id,
        estado=payload.estado,
        observaciones=payload.observaciones,
    )


@router.delete("/items/{solicitud_item_id}", status_code=204)
def delete_solicitud_item_area(
    solicitud_item_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> None:
    return delete_solicitud_item_area_service(db, current_user, solicitud_item_id)


@router.get("/area/{solicitud_id}/historial", response_model=list[HistoriaSolicitudRead])
def list_solicitud_historial(
    solicitud_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> list[HistoriaSolicitudRead]:
    return list_historial_solicitud_service(db, current_user, solicitud_id)
