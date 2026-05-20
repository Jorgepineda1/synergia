from datetime import date, datetime

from pydantic import BaseModel, Field

from src.models.empleado import DocumentType
from src.models.proceso_onboarding import EstadoProcesoOnboarding
from src.schemas.cargo import CargoRead
from src.schemas.empleado import EmpleadoJefeRead


class ProcesoOnboardingCreate(BaseModel):
    nombre: str = Field(min_length=1, max_length=100)
    tipo_documento: DocumentType = DocumentType.CC
    numero_documento: str = Field(min_length=3, max_length=50)
    email: str | None = Field(default=None, min_length=5, max_length=120)
    cargo_id: int = Field(gt=0)
    area_id: int = Field(gt=0)
    jefe_id: int | None = Field(default=None, gt=0)
    fecha_ingreso: date


class ProcesoOnboardingEmpleadoRead(BaseModel):
    id: int
    nombre: str
    tipo_documento: DocumentType
    numero_documento: str
    email: str
    cargo: CargoRead
    jefe: EmpleadoJefeRead | None = None

    model_config = {"from_attributes": True}


class ProcesoOnboardingRead(BaseModel):
    id: int
    codigo_proceso: str
    plantilla_id: int | None = None
    fecha_ingreso: date
    fecha_creacion: datetime
    estado: EstadoProcesoOnboarding
    fecha_cierre: datetime | None = None
    empleado: ProcesoOnboardingEmpleadoRead

    model_config = {"from_attributes": True}


class ProcesoOnboardingEstadoUpdate(BaseModel):
    estado: EstadoProcesoOnboarding
    fecha_cierre: datetime | None = Field(default=None, description="Fecha de cierre (al cerrar)")
