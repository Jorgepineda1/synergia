from pydantic import BaseModel, Field


class PermisoBase(BaseModel):
    name: str = Field(min_length=3, max_length=50)
    description: str | None = Field(default=None, max_length=255)


class PermisoCreate(PermisoBase):
    pass


class PermisoRead(PermisoBase):
    id: int
    state: bool

    model_config = {"from_attributes": True}


class PermisoUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=3, max_length=50)
    description: str | None = Field(default=None, max_length=255)
    state: bool | None = None
