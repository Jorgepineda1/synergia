from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class EspecificacionTecnicaRead(BaseModel):
    id: int
    tipo_computador: str | None
    licencias_software: dict[str, Any] | list[Any] | None
    tallas_uniforme: dict[str, Any] | list[Any] | None
    observaciones: str | None
    fecha_registro: datetime
    usuario_jefe_id: int

    model_config = {"from_attributes": True}


class EspecificacionTecnicaUpsert(BaseModel):
    tipo_computador: str | None = Field(default=None, max_length=30)
    licencias_software: dict[str, Any] | list[Any] | None = None
    tallas_uniforme: dict[str, Any] | list[Any] | None = None
    observaciones: str | None = None
