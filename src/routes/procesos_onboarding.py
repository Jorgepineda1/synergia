from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi_pagination import Page, Params
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.proceso_onboarding_equipo import (
    ProcesoOnboardingEquipoEstadoUpdate,
    ProcesoOnboardingEquipoRead,
)
from src.schemas.proceso_onboarding import (
    ProcesoOnboardingCreate,
    ProcesoOnboardingEstadoUpdate,
    ProcesoOnboardingRead,
)
from src.services.proceso_onboarding_service import (
    create_proceso_onboarding_service,
    get_proceso_onboarding_area_service,
    get_proceso_onboarding_by_id_service,
    get_proceso_onboarding_by_empleado_area_service,
    get_proceso_onboarding_equipo_service,
    list_procesos_onboarding_service,
    list_procesos_onboarding_area_service,
    list_procesos_onboarding_equipo_rows,
    to_proceso_onboarding_equipo_read,
    update_proceso_onboarding_area_service,
    update_proceso_onboarding_estado_jefe_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/", response_model=Page[ProcesoOnboardingRead])
def list_procesos_onboarding(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
    search: str | None = None,
) -> Page[ProcesoOnboardingRead]:
    procesos = list_procesos_onboarding_service(db, search=search)
    if not procesos.items:
        raise HTTPException(status_code=404, detail="No se encontraron procesos de onboarding")
    return procesos


@router.get("/area", response_model=Page[ProcesoOnboardingRead])
def list_procesos_onboarding_area(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
    estado: str | None = Query(None, description="Filtrar por estado"),
) -> Page[ProcesoOnboardingRead]:
    return list_procesos_onboarding_area_service(db, current_user, estado=estado)


@router.get("/area/{proceso_id}", response_model=ProcesoOnboardingRead)
def get_proceso_onboarding_area(
    proceso_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> ProcesoOnboardingRead:
    return get_proceso_onboarding_area_service(db, current_user, proceso_id)


@router.put("/area/{proceso_id}", response_model=ProcesoOnboardingRead)
def update_proceso_onboarding_area(
    proceso_id: int,
    payload: ProcesoOnboardingEstadoUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> ProcesoOnboardingRead:
    return update_proceso_onboarding_area_service(db, current_user, proceso_id, payload)


@router.get("/empleados/{empleado_id}/activo", response_model=ProcesoOnboardingRead | None)
def get_proceso_onboarding_activo_empleado_area(
    empleado_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> ProcesoOnboardingRead | None:
    proceso = get_proceso_onboarding_by_empleado_area_service(db, current_user, empleado_id)
    if proceso is None:
        return None
    return ProcesoOnboardingRead.model_validate(proceso)


@router.get("/equipo", response_model=Page[ProcesoOnboardingEquipoRead])
def list_procesos_onboarding_equipo(
    params: Annotated[Params, Depends()],
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "JEFE_INMEDIATO"))],
    estado: str | None = Query(None),
    search: str | None = Query(None),
) -> Page[ProcesoOnboardingEquipoRead]:
    rows, total = list_procesos_onboarding_equipo_rows(
        db, current_user, params, estado=estado, search=search
    )
    items = [to_proceso_onboarding_equipo_read(row) for row in rows]
    return Page[ProcesoOnboardingEquipoRead].create(items, params, total=total)


@router.get("/equipo/{proceso_id}", response_model=ProcesoOnboardingEquipoRead)
def get_proceso_onboarding_equipo(
    proceso_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "JEFE_INMEDIATO"))],
) -> ProcesoOnboardingEquipoRead:
    proceso = get_proceso_onboarding_equipo_service(db, current_user, proceso_id)
    return to_proceso_onboarding_equipo_read(proceso)


@router.patch("/equipo/{proceso_id}/estado", response_model=ProcesoOnboardingEquipoRead)
def patch_proceso_onboarding_estado_jefe(
    proceso_id: int,
    payload: ProcesoOnboardingEquipoEstadoUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "JEFE_INMEDIATO"))],
) -> ProcesoOnboardingEquipoRead:
    return update_proceso_onboarding_estado_jefe_service(
        db,
        current_user,
        proceso_id,
        nuevo_estado=payload.estado,
        fecha_cierre=payload.fecha_cierre,
    )


@router.get("/{proceso_id}", response_model=ProcesoOnboardingRead)
def get_proceso_onboarding(
    proceso_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
) -> ProcesoOnboardingRead:
    return get_proceso_onboarding_by_id_service(db, proceso_id)


@router.post("/", response_model=ProcesoOnboardingRead, status_code=201)
def create_proceso_onboarding(
    payload: ProcesoOnboardingCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "RRHH"))],
) -> ProcesoOnboardingRead:
    return create_proceso_onboarding_service(db, payload, current_user)
