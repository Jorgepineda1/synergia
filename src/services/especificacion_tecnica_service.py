from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.empleado import Empleado
from src.models.especificacion_tecnica import EspecificacionTecnica
from src.models.proceso_onboarding import ProcesoOnboarding
from src.models.user import User


def upsert_especificacion_tecnica_service(
    db: Session,
    user: User,
    proceso_id: int,
    *,
    tipo_computador: str | None,
    licencias_software: dict | list | None,
    tallas_uniforme: dict | list | None,
    observaciones: str | None,
) -> EspecificacionTecnica:
    if user.empleado_id is None:
        raise HTTPException(
            status_code=403,
            detail="Tu usuario debe estar vinculado a un empleado para usar el modulo de jefe de area",
        )

    proceso = db.scalar(
        select(ProcesoOnboarding)
        .join(Empleado, ProcesoOnboarding.empleado_id == Empleado.id)
        .where(
            ProcesoOnboarding.id == proceso_id,
            Empleado.jefe_id == user.empleado_id,
        )
    )
    if proceso is None:
        raise HTTPException(
            status_code=404,
            detail="Proceso de onboarding no encontrado o no pertenece a tu equipo",
        )

    row = proceso.especificacion_tecnica
    now = datetime.utcnow()
    if row is None:
        row = EspecificacionTecnica(
            onboarding_id=proceso.id,
            tipo_computador=tipo_computador,
            licencias_software=licencias_software,
            tallas_uniforme=tallas_uniforme,
            observaciones=observaciones,
            fecha_registro=now,
            usuario_jefe_id=user.id,
        )
        db.add(row)
    else:
        row.tipo_computador = tipo_computador
        row.licencias_software = licencias_software
        row.tallas_uniforme = tallas_uniforme
        row.observaciones = observaciones
        row.fecha_registro = now
        row.usuario_jefe_id = user.id

    db.commit()
    db.refresh(row)
    return row
