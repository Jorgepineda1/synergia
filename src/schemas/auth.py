from pydantic import BaseModel, Field

from src.schemas.user import UserPublic


class LoginRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class LoginResponse(BaseModel):
    message: str
    user: UserPublic
