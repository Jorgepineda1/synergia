from datetime import datetime

from pydantic import BaseModel, Field

from src.models.proceso_onboarding import EstadoProcesoOnboarding
from src.schemas.especificacion_tecnica import EspecificacionTecnicaRead
from src.schemas.proceso_onboarding import ProcesoOnboardingRead


class PasoSeguimientoOnboardingRead(BaseModel):
    orden: int = Field(ge=0, le=2)
    clave: str
    titulo: str
    descripcion: str
    completado: bool
    en_curso: bool
    pendiente: bool
    fecha_referencia: datetime | None = None

    model_config = {"from_attributes": True}


class ProcesoOnboardingEquipoRead(ProcesoOnboardingRead):
    especificacion_tecnica: EspecificacionTecnicaRead | None = None
    pasos_seguimiento: list[PasoSeguimientoOnboardingRead] = Field(default_factory=list)


class ProcesoOnboardingEquipoEstadoUpdate(BaseModel):
    estado: EstadoProcesoOnboarding
    fecha_cierre: datetime | None = Field(
        default=None,
        description="Al pasar a cerrado; si se omite, el servidor usa la fecha UTC actual",
    )
