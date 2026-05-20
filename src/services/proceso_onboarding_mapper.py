from datetime import date, datetime

from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding
from src.schemas.especificacion_tecnica import EspecificacionTecnicaRead
from src.schemas.proceso_onboarding import ProcesoOnboardingRead
from src.schemas.proceso_onboarding_equipo import (
    PasoSeguimientoOnboardingRead,
    ProcesoOnboardingEquipoRead,
)


def build_pasos_seguimiento(proceso: ProcesoOnboarding) -> list[PasoSeguimientoOnboardingRead]:
    estado = proceso.estado
    current_order = {
        EstadoProcesoOnboarding.REGISTRADO: 0,
        EstadoProcesoOnboarding.EN_PROCESO: 1,
        EstadoProcesoOnboarding.CERRADO: 2,
    }[estado]
    cerrado = estado == EstadoProcesoOnboarding.CERRADO
    definiciones: list[tuple[int, str, str, str, datetime | None]] = [
        (
            0,
            "registrado",
            "Registro del ingreso",
            "El ingreso del colaborador quedó registrado en el sistema.",
            proceso.fecha_creacion,
        ),
        (
            1,
            "en_proceso",
            "Gestión del onboarding",
            "Gestiones operativas: especificaciones, activos, inducción y demás trámites.",
            _as_datetime(proceso.fecha_ingreso),
        ),
        (
            2,
            "cerrado",
            "Cierre",
            "Proceso de onboarding finalizado para el colaborador.",
            proceso.fecha_cierre,
        ),
    ]

    return [
        PasoSeguimientoOnboardingRead(
            orden=orden,
            clave=clave,
            titulo=titulo,
            descripcion=descripcion,
            completado=orden < current_order or cerrado,
            en_curso=orden == current_order and not cerrado,
            pendiente=orden > current_order and not cerrado,
            fecha_referencia=fecha_ref,
        )
        for orden, clave, titulo, descripcion, fecha_ref in definiciones
    ]


def to_proceso_onboarding_equipo_read(proceso_orm: ProcesoOnboarding) -> ProcesoOnboardingEquipoRead:
    especificacion = proceso_orm.especificacion_tecnica
    especificacion_read = (
        EspecificacionTecnicaRead.model_validate(especificacion)
        if especificacion
        else None
    )
    base = ProcesoOnboardingRead.model_validate(proceso_orm)
    return ProcesoOnboardingEquipoRead(
        **base.model_dump(),
        especificacion_tecnica=especificacion_read,
        pasos_seguimiento=build_pasos_seguimiento(proceso_orm),
    )


def _as_datetime(value: date | datetime | None) -> datetime | None:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    return datetime.combine(value, datetime.min.time())
