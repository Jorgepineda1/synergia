from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from src.dependencies.deps import require_puestos_assign, require_puestos_read
from src.models.user import User
from src.schemas.puesto_fisico import (
    AsignarPuestoFisicoRequest,
    AsignarPuestoFisicoResponse,
    ColaboradorPuestoRead,
    PlanoPisoRead,
)
from src.services.puesto_fisico_service import (
    assign_puesto_fisico_service,
    get_plano_piso_service,
    list_colaboradores_puesto_service,
)
from src.settings.database import get_db

router = APIRouter()


@router.get("/plano", response_model=PlanoPisoRead)
def get_plano_piso(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_puestos_read())],
    sede: int = Query(1, ge=1, le=3),
    piso: int = Query(1, ge=1, le=3),
) -> PlanoPisoRead:
    return get_plano_piso_service(db, sede, piso)


@router.get("/colaboradores", response_model=list[ColaboradorPuestoRead])
def list_colaboradores_puesto(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_puestos_read())],
) -> list[ColaboradorPuestoRead]:
    return list_colaboradores_puesto_service(db)


@router.post("/asignar", response_model=AsignarPuestoFisicoResponse)
def asignar_puesto_fisico(
    payload: AsignarPuestoFisicoRequest,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_puestos_assign())],
) -> AsignarPuestoFisicoResponse:
    return assign_puesto_fisico_service(
        db,
        current_user,
        empleado_id=payload.empleado_id,
        activo_id=payload.activo_id,
    )
