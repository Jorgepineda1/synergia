from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.activo import (
    ActivoRead,
    AsignarActivoRequest,
    AsignarActivoResponse,
    ActivoSolicitudRead,
    ActivoSolicitudUpdate,
)
from src.services.activo_service import (
    assign_activos_service,
    get_activo_service,
    get_activo_solicitud_service,
    list_activos_service,
    update_activo_solicitud_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/", response_model=Page[ActivoSolicitudRead])
def list_activos(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
    estado: str | None = Query(None, description="Filtrar por estado"),
) -> Page[ActivoSolicitudRead]:
    return list_activos_service(db, current_user, estado=estado)


@router.get("/{activo_id}", response_model=ActivoRead)
def get_activo(
    activo_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> ActivoRead:
    return get_activo_service(db, current_user, activo_id)


@router.get("/solicitud/{activo_solicitud_id}", response_model=ActivoSolicitudRead)
def get_activo_solicitud(
    activo_solicitud_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> ActivoSolicitudRead:
    return get_activo_solicitud_service(db, current_user, activo_solicitud_id)


@router.post("/asignar", response_model=AsignarActivoResponse, status_code=201)
def assign_activos(
    payload: AsignarActivoRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> AsignarActivoResponse:
    return assign_activos_service(db, current_user, payload)


@router.put("/solicitud/{activo_solicitud_id}", response_model=dict)
def update_activo_solicitud(
    activo_solicitud_id: int,
    payload: ActivoSolicitudUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> dict:
    update_activo_solicitud_service(db, current_user, activo_solicitud_id, payload)
    return {"message": "Actualizado exitosamente"}
