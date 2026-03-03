from pydantic import BaseModel, Field

from src.schemas.gerencia import GerenciaRead


class AreaBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    gerencia_id: int = Field(gt=0)
    responsable_id: int | None = Field(default=None, gt=0)


class AreaCreate(AreaBase):
    pass


class AreaRead(BaseModel):
    id: int
    name: str
    state: bool
    id_responsable: int | None
    gerencia: GerenciaRead

    model_config = {"from_attributes": True}


class AreaUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    gerencia_id: int | None = Field(default=None, gt=0)
    responsable_id: int | None = Field(default=None, gt=0)
    state: bool | None = None
