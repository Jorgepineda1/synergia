from pydantic import BaseModel, Field

from src.schemas.user import UserPublic


class LoginRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class LoginResponse(BaseModel):
    message: str
    user: UserPublic


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str = Field(min_length=5, max_length=120)
    full_name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=6, max_length=128)


class RegisterResponse(BaseModel):
    message: str
    user: UserPublic


class VerifyEmailResponse(BaseModel):
    message: str
    user: UserPublic


class ResendVerificationRequest(BaseModel):
    email: str = Field(min_length=5, max_length=120)


class ResendVerificationResponse(BaseModel):
    message: str
