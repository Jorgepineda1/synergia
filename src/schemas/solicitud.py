from __future__ import annotations

from datetime import date, datetime
from enum import Enum

from pydantic import BaseModel, Field, model_validator

from src.schemas.area import AreaRead
from src.schemas.item import ItemRead
from src.schemas.user import UserRead


class SolicitudEstadoEnum(str, Enum):
    PENDIENTE = "pendiente"
    EN_PROCESO = "en_proceso"
    ENTREGADO = "entregado"
    COMPLETADA = "completada"
    RECHAZADA = "rechazada"


class SolicitudRead(BaseModel):
    id: int
    codigo: str
    empleado_nombre: str | None = None
    area_nombre: str | None = None
    onboarding_id: int | None = None
    area_id: int | None = None
    descripcion: str | None = None
    estado: str
    fecha_limite: date | None = None
    fecha_entrega: date | None = None
    fecha_creacion: datetime
    fecha_actualizacion: datetime | None = None
    responsable_asignado: int | None = None
    usuario_id: int
    creado_por: int
    operator_id: int | None = None
    usuario: UserRead | None = None
    area: AreaRead | None = None
    from pydantic import Field as _Field
    items: list[SolicitudItemRead] = _Field(default_factory=list)

    model_config = {"from_attributes": True}

    @model_validator(mode="wrap")
    @classmethod
    def enrich_onboarding_codigo(cls, value, handler):
        from src.models.solicitud import Solicitud
        from src.services.solicitud_codigo import build_onboarding_solicitud_codigo

        result = handler(value)
        if not isinstance(value, Solicitud):
            return result

        empleado = None
        if value.proceso is not None and value.proceso.empleado is not None:
            empleado = value.proceso.empleado
        elif value.usuario is not None and value.usuario.empleado is not None:
            empleado = value.usuario.empleado

        area = value.area
        updates: dict[str, str] = {}
        if empleado is not None:
            updates["empleado_nombre"] = empleado.nombre
        if area is not None:
            updates["area_nombre"] = area.name
        if empleado is not None and area is not None:
            updates["codigo"] = build_onboarding_solicitud_codigo(area.name, empleado.nombre)

        if not updates:
            return result

        return result.model_copy(update=updates)


class SolicitudEstadoUpdate(BaseModel):
    estado: SolicitudEstadoEnum
    observacion: str | None = Field(default=None, max_length=500)
    usuario_id: int | None = Field(default=None, gt=0)
    activos: list["ActivoEntrega"] | None = None


class SolicitudCreate(BaseModel):
    area_id: int = Field(gt=0)
    descripcion: str | None = Field(default=None, max_length=500)
    fecha_limite: date | None = None


class SolicitudItemRead(BaseModel):
    id: int
    solicitud_id: int
    item_id: int
    cantidad_solicitada: int
    estado: str
    fecha_limite: date | None = None
    fecha_entrega: date | None = None
    requiere_validacion_jefe: bool
    observaciones: str | None = None
    item: ItemRead

    model_config = {"from_attributes": True}


class SolicitudItemCreate(BaseModel):
    item_id: int = Field(gt=0)
    cantidad_solicitada: int = Field(default=1, gt=0)
    fecha_limite: date | None = None
    requiere_validacion_jefe: bool = False
    observaciones: str | None = Field(default=None, max_length=500)


class SolicitudItemUpdate(BaseModel):
    cantidad_solicitada: int | None = Field(default=None, gt=0)
    fecha_limite: date | None = None
    requiere_validacion_jefe: bool | None = None
    observaciones: str | None = Field(default=None, max_length=500)


class SolicitudItemEstadoUpdate(BaseModel):
    estado: SolicitudEstadoEnum
    observaciones: str | None = Field(default=None, max_length=500)


class HistoriaSolicitudRead(BaseModel):
    id: int
    solicitud_id: int
    estado_anterior: str
    estado_nuevo: str
    fecha_cambio: datetime
    usuario_id: int
    observacion: str | None = None

    model_config = {"from_attributes": True}


class ActivoEntrega(BaseModel):
    solicitud_item_id: int
    serial: str | None = Field(default=None, max_length=100)
    entregar: bool = True
