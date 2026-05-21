from datetime import date
from pydantic import BaseModel, Field, model_validator

from src.schemas.item import ItemRead
from src.schemas.solicitud import SolicitudRead


class ActivoBase(BaseModel):
    item_id: int = Field(gt=0)
    serial: str | None = Field(default=None, max_length=100)
    estado: str = Field(default="disponible")


class ActivoRead(ActivoBase):
    id: int
    item: ItemRead | None = None

    model_config = {"from_attributes": True}


class AsignarActivoRequest(BaseModel):
    empleado_id: int = Field(gt=0, description="ID del empleado del área")
    activos_ids: list[int] = Field(min_length=1, description="IDs de activos a asignar")


class AsignarActivoResponse(BaseModel):
    solicitud_id: int
    empleado_id: int
    activos_asignados: int
    estado: str = "exitosa"


class ActivoSolicitudUpdate(BaseModel):
    estado: str = Field(description="Estado de la solicitud de activo")
    fecha_devolucion: str | None = Field(default=None, description="Fecha de devolución")


class ActivoSolicitudRead(BaseModel):
    id: int
    solicitud_id: int
    activo_id: int
    fecha_entrega: date | None = None
    fecha_devolucion: date | None = None
    estado: str
    activo: ActivoRead
    solicitud: SolicitudRead | None = None

    model_config = {"from_attributes": True}

    @model_validator(mode="wrap")
    @classmethod
    def enrich_solicitud_empleado(cls, value, handler):
        from src.models.activo_solicitud import ActivoSolicitud

        result = handler(value)
        if not isinstance(value, ActivoSolicitud) or value.solicitud is None:
            return result

        return result.model_copy(
            update={"solicitud": SolicitudRead.model_validate(value.solicitud)}
        )
