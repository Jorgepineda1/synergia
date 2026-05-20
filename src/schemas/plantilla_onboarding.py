from datetime import date

from pydantic import BaseModel, Field, model_validator

from src.schemas.cargo import CargoRead
from src.schemas.item import ItemRead


class PlantillaItemBase(BaseModel):
    item_id: int = Field(gt=0)
    cantidad_solicitada: int = Field(default=1, gt=0)
    sla_dias: int = Field(ge=0)
    requiere_validacion_jefe: bool = False


class PlantillaItemCreate(PlantillaItemBase):
    pass


class PlantillaItemUpdate(BaseModel):
    item_id: int | None = Field(default=None, gt=0)
    cantidad_solicitada: int | None = Field(default=None, gt=0)
    sla_dias: int | None = Field(default=None, ge=0)
    requiere_validacion_jefe: bool | None = None


class PlantillaItemRead(BaseModel):
    id: int
    plantilla_id: int
    item_id: int
    cantidad_solicitada: int
    sla_dias: int
    requiere_validacion_jefe: bool
    item: ItemRead

    model_config = {"from_attributes": True}


class PlantillaOnboardingBase(BaseModel):
    cargo_id: int = Field(gt=0)
    version: int = Field(ge=1)
    vigente_desde: date
    vigente_hasta: date | None = None
    activa: bool = True

    @model_validator(mode="after")
    def validate_dates(self) -> "PlantillaOnboardingBase":
        if self.vigente_hasta is not None and self.vigente_hasta < self.vigente_desde:
            raise ValueError("vigente_hasta no puede ser anterior a vigente_desde")
        return self


class PlantillaOnboardingCreate(PlantillaOnboardingBase):
    items: list[PlantillaItemCreate] = Field(default_factory=list)


class PlantillaOnboardingUpdate(BaseModel):
    version: int | None = Field(default=None, ge=1)
    vigente_desde: date | None = None
    vigente_hasta: date | None = None
    activa: bool | None = None


class PlantillaOnboardingRead(BaseModel):
    id: int
    cargo_id: int
    version: int
    vigente_desde: date
    vigente_hasta: date | None
    activa: bool
    cargo: CargoRead
    items: list[PlantillaItemRead] = Field(default_factory=list)

    model_config = {"from_attributes": True}
