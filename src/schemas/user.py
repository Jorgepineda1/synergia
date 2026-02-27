from pydantic import BaseModel, Field

from src.schemas.role import RoleRead


class UserBase(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=120)
    full_name: str = Field(min_length=1, max_length=120)
    is_active: bool = True


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)
    role_id: int = Field(gt=0)
    cargo_id: int = Field(gt=0)


class UserRead(UserBase):
    id: int
    role: RoleRead | None = None

    model_config = {"from_attributes": True}


class UserPublic(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    is_active: bool
    role: str | None
