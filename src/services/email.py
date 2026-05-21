import asyncio
import threading
from datetime import datetime

try:
    import aiosmtplib as _aiosmtplib
except Exception:
    _aiosmtplib = None

from email.message import EmailMessage

from src.settings.config import settings


def schedule_email(coro):
    """Schedule an async email task from sync or async context."""
    try:
        loop = asyncio.get_running_loop()
        loop.create_task(coro)
    except RuntimeError:

        def run_coro():
            try:
                asyncio.run(coro)
            except Exception as exc:
                print(f"[email] Async send failed: {exc}")

        threading.Thread(target=run_coro, daemon=True).start()


def _from_address() -> str:
    if settings.smtp_user:
        if settings.smtp_from_name:
            return f"{settings.smtp_from_name} <{settings.smtp_user}>"
        return settings.smtp_user
    return "no-reply@onboarding.local"


def _smtp_kwargs() -> dict:
    kwargs = {
        "hostname": settings.smtp_host,
        "port": settings.smtp_port,
    }
    if settings.smtp_user and settings.smtp_password:
        if settings.smtp_port == 465:
            kwargs["use_tls"] = True
        else:
            kwargs["start_tls"] = True
        kwargs["username"] = settings.smtp_user
        kwargs["password"] = settings.smtp_password
    return kwargs


async def _send_message(msg: EmailMessage, *, context: str) -> None:
    print(f"[email] Sending {context} to {msg['To']}: {msg['Subject']}")
    if _aiosmtplib is None:
        print("[email] aiosmtplib not available, skipping actual send")
        return
    if not settings.smtp_user or not settings.smtp_password:
        print("[email] SMTP credentials not configured, skipping actual send")
        return

    try:
        await _aiosmtplib.send(msg, **_smtp_kwargs())
        print(f"[email] {context} sent successfully")
    except Exception as exc:
        print(f"[email] Failed to send {context}: {exc}")
        raise


async def send_new_solicitud(
    to_email: str,
    operador_name: str | None,
    codigo: str,
    descripcion: str | None,
    area_name: str | None,
    fecha_limite: str | None,
):
    """Enviar notificación al operador de área sobre nueva solicitud."""
    msg = EmailMessage()
    subject = f"Nueva solicitud {codigo} - {area_name or ''}".strip()
    msg["Subject"] = subject
    msg["From"] = _from_address()
    msg["To"] = to_email

    plain = (
        f"Nueva solicitud {codigo}\n"
        f"Area: {area_name}\n"
        f"Descripcion: {descripcion or '-'}\n"
        f"Fecha límite: {fecha_limite or '-'}\n"
        f"Asignada a: {operador_name or to_email}\n"
    )
    html = f"""
    <html>
        <body>
            <h2>Nueva solicitud <strong>{codigo}</strong></h2>
            <p><strong>Área:</strong> {area_name or '-'}</p>
            <p><strong>Descripción:</strong> {descripcion or '-'}</p>
            <p><strong>Fecha límite:</strong> {fecha_limite or '-'}</p>
            <p>Acciones disponibles: revisar la solicitud en el módulo de Operaciones.</p>
        </body>
    </html>
    """
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    await _send_message(msg, context="new solicitud notification")


async def send_delivery_act(
    to_email: str,
    item_name: str,
    serial: str,
    fecha_entrega: str,
    solicitud_codigo: str | None = None,
    empleado_name: str | None = None,
):
    """Enviar acta de entrega al empleado."""
    msg = EmailMessage()
    subject = f"Acta de entrega - {item_name}"
    msg["Subject"] = subject
    msg["From"] = _from_address()
    msg["To"] = to_email

    plain = (
        f"Se ha entregado el ítem {item_name} (serial: {serial}) en fecha {fecha_entrega}.\n"
        f"Solicitud: {solicitud_codigo or '-'}\n"
        f"Recibido por: {empleado_name or to_email}\n"
    )
    html = f"""
    <html>
        <body>
            <h2>Acta de Entrega</h2>
            <p>Estimado(a) <strong>{empleado_name or ''}</strong>,</p>
            <p>Se confirma la entrega del siguiente equipo:</p>
            <table border="1" cellpadding="6" cellspacing="0">
                <tr><th>Item</th><th>Serial</th><th>Fecha de entrega</th><th>Solicitud</th></tr>
                <tr><td>{item_name}</td><td>{serial}</td><td>{fecha_entrega}</td><td>{solicitud_codigo or '-'}</td></tr>
            </table>
            <p>Por favor conserve este correo como comprobante del acta de entrega.</p>
        </body>
    </html>
    """
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    await _send_message(msg, context="delivery act")


async def send_login_notification(
    to_email: str,
    *,
    full_name: str,
    username: str,
    login_at: datetime,
    client_ip: str | None = None,
):
    """Notificar al usuario que se inició sesión en su cuenta."""
    msg = EmailMessage()
    msg["Subject"] = "Inicio de sesión en Onboarding Manager"
    msg["From"] = _from_address()
    msg["To"] = to_email

    when = login_at.strftime("%d/%m/%Y %H:%M UTC")
    ip_line = f"Dirección IP: {client_ip}\n" if client_ip else ""
    login_url = f"{settings.public_app_url.rstrip('/')}/login"

    plain = (
        f"Hola {full_name},\n\n"
        f"Se registró un inicio de sesión en tu cuenta ({username}) el {when}.\n"
        f"{ip_line}"
        f"Si no fuiste tú, cambia tu contraseña y contacta al administrador.\n\n"
        f"Acceso: {login_url}\n"
    )
    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #1f2937;">
        <h2 style="color: #14446C;">Inicio de sesión detectado</h2>
        <p>Hola <strong>{full_name}</strong>,</p>
        <p>Se registró un inicio de sesión en tu cuenta <strong>{username}</strong>.</p>
        <ul>
          <li><strong>Fecha y hora:</strong> {when}</li>
          {f"<li><strong>IP:</strong> {client_ip}</li>" if client_ip else ""}
        </ul>
        <p>Si no reconoces esta actividad, cambia tu contraseña de inmediato y avisa al administrador.</p>
        <p><a href="{login_url}" style="color:#14446C;">Ir al inicio de sesión</a></p>
      </body>
    </html>
    """
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    await _send_message(msg, context="login notification")


async def send_email_verification(
    to_email: str,
    *,
    full_name: str,
    username: str,
    verify_url: str,
):
    """Enviar enlace para confirmar el correo antes de activar la cuenta."""
    msg = EmailMessage()
    msg["Subject"] = "Confirma tu correo - Onboarding Manager"
    msg["From"] = _from_address()
    msg["To"] = to_email

    plain = (
        f"Hola {full_name},\n\n"
        f"Gracias por registrarte en Onboarding Manager.\n"
        f"Usuario: {username}\n\n"
        f"Confirma tu correo abriendo este enlace (válido por {settings.email_verification_hours} horas):\n"
        f"{verify_url}\n\n"
        f"Si no creaste esta cuenta, ignora este mensaje.\n"
    )
    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #1f2937;">
        <h2 style="color: #14446C;">Confirma tu correo</h2>
        <p>Hola <strong>{full_name}</strong>,</p>
        <p>Para activar tu cuenta <strong>{username}</strong>, confirma tu correo electrónico:</p>
        <p style="margin: 24px 0;">
          <a href="{verify_url}" style="background:#14446C;color:#fff;padding:12px 20px;text-decoration:none;border-radius:8px;font-weight:bold;">
            Verificar correo
          </a>
        </p>
        <p style="font-size:12px;color:#6b7280;">
          El enlace expira en {settings.email_verification_hours} horas.
          Si el botón no funciona, copia y pega esta URL en el navegador:<br/>
          <a href="{verify_url}">{verify_url}</a>
        </p>
      </body>
    </html>
    """
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    await _send_message(msg, context="email verification")


async def send_registration_confirmation(
    to_email: str,
    *,
    full_name: str,
    username: str,
    role_name: str | None = None,
):
    """Confirmar al usuario que su cuenta fue creada."""
    msg = EmailMessage()
    msg["Subject"] = "Confirmación de registro - Onboarding Manager"
    msg["From"] = _from_address()
    msg["To"] = to_email

    login_url = f"{settings.public_app_url.rstrip('/')}/login"
    role_line = f"Rol asignado: {role_name}\n" if role_name else ""

    plain = (
        f"Hola {full_name},\n\n"
        f"Tu cuenta fue creada correctamente en Onboarding Manager.\n"
        f"Usuario: {username}\n"
        f"Correo: {to_email}\n"
        f"{role_line}\n"
        f"Ya puedes iniciar sesión aquí: {login_url}\n"
    )
    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #1f2937;">
        <h2 style="color: #14446C;">Registro confirmado</h2>
        <p>Hola <strong>{full_name}</strong>,</p>
        <p>Tu cuenta en <strong>Onboarding Manager</strong> fue creada correctamente.</p>
        <table cellpadding="6" cellspacing="0" style="border-collapse: collapse;">
          <tr><td><strong>Usuario</strong></td><td>{username}</td></tr>
          <tr><td><strong>Correo</strong></td><td>{to_email}</td></tr>
          {f"<tr><td><strong>Rol</strong></td><td>{role_name}</td></tr>" if role_name else ""}
        </table>
        <p style="margin-top:16px;">
          <a href="{login_url}" style="background:#14446C;color:#fff;padding:10px 16px;text-decoration:none;border-radius:8px;">
            Iniciar sesión
          </a>
        </p>
      </body>
    </html>
    """
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    await _send_message(msg, context="registration confirmation")


def notify_login_email(
    *,
    email: str,
    full_name: str,
    username: str,
    client_ip: str | None = None,
) -> None:
    if not settings.auth_emails_enabled:
        return
    schedule_email(
        send_login_notification(
            email,
            full_name=full_name,
            username=username,
            login_at=datetime.utcnow(),
            client_ip=client_ip,
        )
    )


def notify_verification_email(
    *,
    email: str,
    full_name: str,
    username: str,
    verify_url: str,
) -> None:
    if not settings.auth_emails_enabled:
        return
    schedule_email(
        send_email_verification(
            email,
            full_name=full_name,
            username=username,
            verify_url=verify_url,
        )
    )


def notify_registration_email(
    *,
    email: str,
    full_name: str,
    username: str,
    role_name: str | None = None,
) -> None:
    if not settings.auth_emails_enabled:
        return
    schedule_email(
        send_registration_confirmation(
            email,
            full_name=full_name,
            username=username,
            role_name=role_name,
        )
    )
