from pydantic import BaseModel, Field

from src.schemas.role import RoleRead


class UserBase(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=120)
    full_name: str | None = Field(default=None, max_length=120)
    is_active: bool = True


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)
    role_ids: list[int] = Field(default_factory=list)


class UserRead(UserBase):
    id: int
    roles: list[RoleRead] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class UserPublic(BaseModel):
    id: int
    username: str
    email: str
    full_name: str | None = None
    is_active: bool
    roles: list[str]
