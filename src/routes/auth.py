from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session

from src.models.user import User
from src.dependencies.deps import get_current_user
from src.schemas.auth import (
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    RegisterResponse,
    ResendVerificationRequest,
    ResendVerificationResponse,
    VerifyEmailResponse,
)
from src.schemas.user import UserPublic
from src.services.auth_service import (
    confirm_email_verification,
    login_user,
    register_user,
    resend_email_verification,
    send_login_notification,
    to_public_user,
)
from src.settings.database import get_db


router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(
    payload: LoginRequest,
    request: Request,
    db: Annotated[Session, Depends(get_db)],
) -> LoginResponse:
    user = login_user(db, payload.username, payload.password)
    client_ip = request.client.host if request.client else None
    send_login_notification(user, client_ip=client_ip)

    return LoginResponse(
        message="Login válido. Usa Basic Auth para endpoints protegidos.",
        user=to_public_user(user),
    )


@router.post("/register", response_model=RegisterResponse, status_code=201)
def register(
    payload: RegisterRequest,
    db: Annotated[Session, Depends(get_db)],
) -> RegisterResponse:
    user = register_user(db, payload)
    return RegisterResponse(
        message=(
            "Cuenta creada. Revisa tu correo y haz clic en el enlace de verificación "
            "para activar tu cuenta antes de iniciar sesión."
        ),
        user=to_public_user(user),
    )


@router.get("/verify-email", response_model=VerifyEmailResponse)
def verify_email(
    db: Annotated[Session, Depends(get_db)],
    token: str = Query(min_length=10),
) -> VerifyEmailResponse:
    user = confirm_email_verification(db, token)
    return VerifyEmailResponse(
        message="Correo verificado correctamente. Ya puedes iniciar sesión.",
        user=to_public_user(user),
    )


@router.post("/resend-verification", response_model=ResendVerificationResponse)
def resend_verification(
    payload: ResendVerificationRequest,
    db: Annotated[Session, Depends(get_db)],
) -> ResendVerificationResponse:
    resend_email_verification(db, payload.email)
    return ResendVerificationResponse(
        message=(
            "Si el correo está registrado y pendiente de verificación, "
            "enviamos un nuevo enlace."
        )
    )


@router.get("/me", response_model=UserPublic)
def me(current_user: Annotated[User, Depends(get_current_user)]) -> UserPublic:
    return to_public_user(current_user)
