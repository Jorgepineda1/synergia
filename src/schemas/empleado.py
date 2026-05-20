from pydantic import BaseModel, Field

from src.models.empleado import DocumentType
from src.schemas.cargo import CargoRead


class EmpleadoBase(BaseModel):
    nombre: str = Field(min_length=1, max_length=100)
    tipo_documento: DocumentType
    numero_documento: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=120)
    cargo_id: int = Field(gt=0)
    jefe_id: int | None = Field(default=None, gt=0)


class EmpleadoCreate(EmpleadoBase):
    pass


class EmpleadoJefeRead(BaseModel):
    id: int
    nombre: str
    email: str

    model_config = {"from_attributes": True}


class EmpleadoRead(BaseModel):
    id: int
    nombre: str
    tipo_documento: DocumentType
    numero_documento: str
    email: str
    cargo: CargoRead
    jefe: EmpleadoJefeRead | None = None

    model_config = {"from_attributes": True}


class EmpleadoUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    tipo_documento: DocumentType | None = None
    numero_documento: str | None = Field(default=None, min_length=3, max_length=50)
    email: str | None = Field(default=None, min_length=5, max_length=120)
    cargo_id: int | None = Field(default=None, gt=0)
    jefe_id: int | None = Field(default=None, gt=0)
