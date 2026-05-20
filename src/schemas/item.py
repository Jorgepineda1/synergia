from pydantic import BaseModel, Field

from src.schemas.area import AreaRead


class ItemBase(BaseModel):
    nombre: str = Field(min_length=1, max_length=150)
    descripcion: str | None = None
    tipo_item: str | None = Field(default=None, max_length=50)
    requiere_serial: bool = False
    area_id: int = Field(gt=0)
    activo: bool = True


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=150)
    descripcion: str | None = None
    tipo_item: str | None = Field(default=None, max_length=50)
    requiere_serial: bool | None = None
    area_id: int | None = Field(default=None, gt=0)
    activo: bool | None = None


class ItemRead(BaseModel):
    id: int
    nombre: str
    descripcion: str | None
    tipo_item: str | None
    requiere_serial: bool
    area_id: int
    activo: bool
    area: AreaRead | None = None

    model_config = {"from_attributes": True}
