from datetime import datetime

from fastapi import HTTPException

from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding


ONBOARDING_TRANSITIONS: dict[EstadoProcesoOnboarding, list[EstadoProcesoOnboarding]] = {
    EstadoProcesoOnboarding.REGISTRADO: [
        EstadoProcesoOnboarding.EN_PROCESO,
        EstadoProcesoOnboarding.CERRADO,
    ],
    EstadoProcesoOnboarding.EN_PROCESO: [EstadoProcesoOnboarding.CERRADO],
    EstadoProcesoOnboarding.CERRADO: [],
}


def apply_estado_transition(
    proceso: ProcesoOnboarding,
    nuevo_estado: EstadoProcesoOnboarding,
    *,
    fecha_cierre: datetime | None,
) -> None:
    estado_actual = EstadoProcesoOnboarding(proceso.estado)
    if nuevo_estado not in ONBOARDING_TRANSITIONS.get(estado_actual, []):
        raise HTTPException(
            status_code=409,
            detail=f"No se puede cambiar de {estado_actual.value} a {nuevo_estado.value}",
        )

    proceso.estado = nuevo_estado
    if nuevo_estado == EstadoProcesoOnboarding.CERRADO:
        proceso.fecha_cierre = fecha_cierre or datetime.utcnow()
