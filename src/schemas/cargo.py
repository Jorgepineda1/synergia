from pydantic import BaseModel, Field

from src.schemas.area import AreaRead


class CargoBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=255)
    area_id: int = Field(gt=0)


class CargoCreate(CargoBase):
    pass


class CargoRead(BaseModel):
    id: int
    name: str
    description: str | None
    state: bool
    area: AreaRead

    model_config = {"from_attributes": True}


class CargoUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=255)
    area_id: int | None = Field(default=None, gt=0)
    state: bool | None = None
