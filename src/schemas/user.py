from pydantic import BaseModel, Field

from src.models.empleado import DocumentType
from src.schemas.area import AreaRead
from src.schemas.cargo import CargoRead
from src.schemas.role import RoleRead


class UserBase(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=120)
    full_name: str = Field(min_length=1, max_length=120)
    is_active: bool = True


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)
    role_id: int = Field(gt=0)
    cargo_id: int | None = Field(default=None, gt=0)
    empleado_id: int | None = Field(default=None, gt=0)
    tipo_documento: DocumentType | None = None
    numero_documento: str | None = Field(default=None, min_length=3, max_length=50)
    jefe_id: int | None = Field(default=None, gt=0)


class UserRead(UserBase):
    id: int
    state: bool
    empleado_id: int | None = None
    role: RoleRead | None = None
    cargo: CargoRead | None = None
    area: AreaRead | None = None

    model_config = {"from_attributes": True}


class UserPublic(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    is_active: bool
    role: str | None
    
class UserUpdate(BaseModel):
    username: str | None = Field(default=None, min_length=3, max_length=50)
    email: str | None = Field(default=None, min_length=5, max_length=120)
    full_name: str | None = Field(default=None, min_length=1, max_length=120)
    is_active: bool | None = None
    password: str | None = Field(default=None, min_length=6, max_length=128)
    role_id: int | None = Field(default=None, gt=0)
    cargo_id: int | None = Field(default=None, gt=0)
    empleado_id: int | None = Field(default=None, gt=0)
    tipo_documento: DocumentType | None = None
    numero_documento: str | None = Field(default=None, min_length=3, max_length=50)
    jefe_id: int | None = Field(default=None, gt=0)
