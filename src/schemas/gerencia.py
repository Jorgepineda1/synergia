from pydantic import BaseModel, Field


class GerenciaBase(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=255)


class GerenciaCreate(GerenciaBase):
    pass


class GerenciaRead(GerenciaBase):
    id: int
    state: bool

    model_config = {"from_attributes": True}


class GerenciaUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=255)
    state: bool | None = None
