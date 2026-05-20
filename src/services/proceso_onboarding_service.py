from datetime import datetime

from sqlalchemy.orm import Session

from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding
from src.models.user import User
from src.schemas.proceso_onboarding import ProcesoOnboardingEstadoUpdate
from src.schemas.proceso_onboarding_equipo import ProcesoOnboardingEquipoRead
from src.services.proceso_onboarding_creation_service import create_proceso_onboarding_service
from src.services.proceso_onboarding_mapper import to_proceso_onboarding_equipo_read
from src.services.proceso_onboarding_query_service import (
    get_jefe_empleado_id,
    get_proceso_accesible_por_jefe,
    get_proceso_onboarding_area_service,
    get_proceso_onboarding_by_empleado_area_service,
    get_proceso_onboarding_by_id_service,
    get_proceso_onboarding_equipo_service,
    list_procesos_onboarding_area_service,
    list_procesos_onboarding_equipo_rows,
    list_procesos_onboarding_service,
)
from src.services.proceso_onboarding_state_service import apply_estado_transition


def update_proceso_onboarding_area_service(
    db: Session,
    user: User,
    proceso_id: int,
    payload: ProcesoOnboardingEstadoUpdate,
) -> ProcesoOnboarding:
    proceso = get_proceso_onboarding_area_service(db, user, proceso_id)
    apply_estado_transition(proceso, payload.estado, fecha_cierre=payload.fecha_cierre)
    db.commit()
    return get_proceso_onboarding_area_service(db, user, proceso_id)


def update_proceso_onboarding_estado_jefe_service(
    db: Session,
    user: User,
    proceso_id: int,
    *,
    nuevo_estado: EstadoProcesoOnboarding,
    fecha_cierre: datetime | None = None,
) -> ProcesoOnboardingEquipoRead:
    jefe_id = get_jefe_empleado_id(db, user)
    proceso = get_proceso_accesible_por_jefe(db, proceso_id, jefe_id)
    apply_estado_transition(proceso, nuevo_estado, fecha_cierre=fecha_cierre)
    db.commit()
    updated = get_proceso_accesible_por_jefe(db, proceso_id, jefe_id)
    return to_proceso_onboarding_equipo_read(updated)
