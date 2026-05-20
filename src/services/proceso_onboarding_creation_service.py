from datetime import datetime
from secrets import token_hex

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import Empleado
from src.models.proceso_onboarding import ProcesoOnboarding
from src.models.user import User
from src.schemas.proceso_onboarding import ProcesoOnboardingCreate
from src.services.plantilla_onboarding_service import get_active_plantilla_for_cargo
from src.services.proceso_onboarding_query_service import get_proceso_onboarding_by_id_service
from src.services.solicitud_service import create_solicitudes_for_onboarding_service


def create_proceso_onboarding_service(
    db: Session,
    payload: ProcesoOnboardingCreate,
    created_by: User,
) -> ProcesoOnboarding:
    employee_email = _resolve_employee_email(payload)

    if db.scalar(select(Empleado).where(Empleado.numero_documento == payload.numero_documento)):
        raise HTTPException(status_code=409, detail="El número de documento ya existe")
    if db.scalar(select(Empleado).where(Empleado.email == employee_email)):
        raise HTTPException(status_code=409, detail="El email ya está asociado a otro empleado")

    cargo = db.get(Cargo, payload.cargo_id)
    if cargo is None or not cargo.state:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    area = db.get(Area, payload.area_id)
    if area is None or not area.state:
        raise HTTPException(status_code=404, detail="Area no encontrada")

    if cargo.area_id != area.id:
        raise HTTPException(status_code=400, detail="El cargo no pertenece al área seleccionada")

    plantilla = get_active_plantilla_for_cargo(db, cargo.id, payload.fecha_ingreso)
    if plantilla is None:
        raise HTTPException(
            status_code=409,
            detail="El cargo no tiene una plantilla de onboarding activa para la fecha de ingreso",
        )

    jefe = _get_jefe(db, payload.jefe_id)

    empleado = Empleado(
        nombre=payload.nombre,
        tipo_documento=payload.tipo_documento,
        numero_documento=payload.numero_documento,
        email=employee_email,
        cargo=cargo,
        jefe=jefe,
    )
    db.add(empleado)

    proceso = ProcesoOnboarding(
        codigo_proceso=_generate_unique_process_code(db),
        empleado=empleado,
        plantilla=plantilla,
        fecha_ingreso=payload.fecha_ingreso,
    )
    db.add(proceso)
    db.flush()
    create_solicitudes_for_onboarding_service(db, proceso, created_by, plantilla=plantilla)
    db.commit()
    return get_proceso_onboarding_by_id_service(db, proceso.id)


def _get_jefe(db: Session, jefe_id: int | None) -> Empleado | None:
    if jefe_id is None:
        return None
    jefe = db.get(Empleado, jefe_id)
    if jefe is None:
        raise HTTPException(status_code=404, detail="Jefe no encontrado")
    return jefe


def _generate_unique_process_code(db: Session) -> str:
    prefix = datetime.utcnow().strftime("ONB-%Y%m%d")
    for _ in range(10):
        candidate = f"{prefix}-{token_hex(3).upper()}"
        exists = db.scalar(
            select(ProcesoOnboarding.id).where(ProcesoOnboarding.codigo_proceso == candidate)
        )
        if exists is None:
            return candidate
    raise HTTPException(
        status_code=500,
        detail="No fue posible generar un código único para el proceso",
    )


def _resolve_employee_email(payload: ProcesoOnboardingCreate) -> str:
    if payload.email is not None:
        return payload.email
    return f"pendiente+{payload.numero_documento}@onboarding.local"
