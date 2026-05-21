from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.cargos import Cargo
from src.models.empleado import DocumentType
from src.models.role import Role
from src.models.user import User
from src.schemas.auth import RegisterRequest
from src.schemas.user import UserPublic
from src.services.email import notify_login_email
from src.services.email_verification_service import (
    resend_verification_email,
    send_verification_email_for_user,
    verify_email_token,
)
from src.services.user_service import create_user
from src.settings.config import settings
from src.settings.security import verify_password

EMAIL_NOT_VERIFIED_DETAIL = (
    "Debes confirmar tu correo antes de iniciar sesión. "
    "Revisa tu bandeja de entrada o solicita un nuevo enlace de verificación."
)


def to_public_user(user: User) -> UserPublic:
    return UserPublic(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        is_active=user.is_active,
        role=user.role.name if user.role else None,
    )


def _ensure_email_verified(db: Session, user: User) -> None:
    from src.settings.schema_compat import email_verification_schema_ready

    if not email_verification_schema_ready(db.get_bind()):
        return
    if user.email_verified_at is None:
        raise HTTPException(status_code=403, detail=EMAIL_NOT_VERIFIED_DETAIL)


def login_user(db: Session, username: str, password: str) -> User:
    stmt = select(User).options(selectinload(User.role)).where(User.username == username)
    user = db.scalar(stmt)
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Usuario o contraseña inválidos")
    if not user.state:
        raise HTTPException(status_code=403, detail="Usuario eliminado")
    _ensure_email_verified(db, user)
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Usuario inactivo")
    return user


def register_user(db: Session, payload: RegisterRequest) -> User:
    if not settings.self_register_enabled:
        raise HTTPException(status_code=403, detail="El registro público está deshabilitado")

    role = db.scalar(
        select(Role).where(Role.name == settings.self_register_role_name, Role.state == True)
    )
    if role is None:
        raise HTTPException(
            status_code=500,
            detail=f"Rol de registro «{settings.self_register_role_name}» no está configurado",
        )

    if role.name == "ROOT":
        raise HTTPException(status_code=400, detail="No se permite auto-registro con rol ROOT")

    cargo = db.scalar(select(Cargo).where(Cargo.state == True).order_by(Cargo.id))
    if cargo is None:
        raise HTTPException(
            status_code=409,
            detail="No hay cargos activos para completar el registro. Contacta al administrador.",
        )

    document_suffix = uuid4().hex[:8].upper()
    numero_documento = f"REG-{payload.username.upper()[:12]}-{document_suffix}"

    user = create_user(
        db,
        username=payload.username.strip(),
        email=str(payload.email).strip().lower(),
        password=payload.password,
        full_name=payload.full_name.strip(),
        role_id=role.id,
        cargo_id=cargo.id,
        tipo_documento=DocumentType.CC,
        numero_documento=numero_documento,
        is_active=False,
        send_registration_email=False,
    )

    send_verification_email_for_user(db, user)
    return user


def confirm_email_verification(db: Session, token: str) -> User:
    return verify_email_token(db, token)


def resend_email_verification(db: Session, email: str) -> None:
    resend_verification_email(db, email)


def send_login_notification(
    user: User,
    *,
    client_ip: str | None = None,
) -> None:
    notify_login_email(
        email=user.email,
        full_name=user.full_name,
        username=user.username,
        client_ip=client_ip,
    )
