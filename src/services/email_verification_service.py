import hashlib
from datetime import datetime, timedelta
from secrets import token_urlsafe

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.models.email_verification_token import EmailVerificationToken
from src.models.user import User
from src.services.email import notify_registration_email, notify_verification_email
from src.settings.config import settings


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _ensure_user_can_verify(user: User) -> None:
    if user.email_verified_at is not None:
        raise HTTPException(status_code=409, detail="El correo ya fue verificado")


def create_email_verification_token(db: Session, user: User) -> str:
    """Invalida tokens previos y devuelve el token plano para el enlace."""
    _ensure_user_can_verify(user)

    now = datetime.utcnow()
    for row in db.scalars(
        select(EmailVerificationToken).where(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.consumed_at.is_(None),
        )
    ).all():
        row.consumed_at = now

    plain_token = token_urlsafe(32)
    db.add(
        EmailVerificationToken(
            user_id=user.id,
            token_hash=_hash_token(plain_token),
            expires_at=now + timedelta(hours=settings.email_verification_hours),
        )
    )
    db.flush()
    return plain_token


def send_verification_email_for_user(db: Session, user: User) -> None:
    plain_token = create_email_verification_token(db, user)
    db.commit()
    verify_url = (
        f"{settings.public_app_url.rstrip('/')}/verify-email?token={plain_token}"
    )
    notify_verification_email(
        email=user.email,
        full_name=user.full_name,
        username=user.username,
        verify_url=verify_url,
    )


def verify_email_token(db: Session, token: str) -> User:
    token = (token or "").strip()
    if not token:
        raise HTTPException(status_code=400, detail="Token de verificación requerido")

    token_row = db.scalar(
        select(EmailVerificationToken)
        .where(EmailVerificationToken.token_hash == _hash_token(token))
    )
    if token_row is None:
        raise HTTPException(status_code=400, detail="Enlace de verificación inválido o expirado")

    if token_row.consumed_at is not None:
        raise HTTPException(status_code=409, detail="Este enlace de verificación ya fue utilizado")

    if token_row.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="El enlace de verificación expiró. Solicita uno nuevo.")

    user = db.scalar(
        select(User)
        .options(selectinload(User.role))
        .where(User.id == token_row.user_id)
    )
    if user is None or not user.state:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    now = datetime.utcnow()
    token_row.consumed_at = now
    user.email_verified_at = now
    user.is_active = True

    db.commit()
    db.refresh(user)

    notify_registration_email(
        email=user.email,
        full_name=user.full_name,
        username=user.username,
        role_name=user.role.name if user.role else None,
    )
    return user


def resend_verification_email(db: Session, email: str) -> None:
    normalized = email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized))
    if user is None:
        # No revelar si el correo existe
        return
    if user.email_verified_at is not None:
        raise HTTPException(status_code=409, detail="Este correo ya está verificado")
    if not user.state:
        raise HTTPException(status_code=403, detail="Usuario no disponible")

    send_verification_email_for_user(db, user)
