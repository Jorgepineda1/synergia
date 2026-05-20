import asyncio
import threading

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
        msg['Subject'] = subject
        msg['From'] = settings.smtp_user or 'no-reply@onboarding.local'
        msg['To'] = to_email

        plain = f"Nueva solicitud {codigo}\nArea: {area_name}\nDescripcion: {descripcion or '-'}\nFecha límite: {fecha_limite or '-'}\nAsignada a: {operador_name or to_email}\n"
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
        msg.add_alternative(html, subtype='html')

        # Log attempt (useful for tests without valid SMTP)
        print(f"[email] Sending new solicitud notification to {to_email}: {subject}")
        if _aiosmtplib is None:
            print("[email] aiosmtplib not available, skipping actual send")
            return

        kwargs = {
            'hostname': settings.smtp_host,
            'port': settings.smtp_port,
        }
        if settings.smtp_user and settings.smtp_password:
            if settings.smtp_port == 465:
                kwargs['use_tls'] = True
            else:
                kwargs['start_tls'] = True
            kwargs['username'] = settings.smtp_user
            kwargs['password'] = settings.smtp_password

        try:
            await _aiosmtplib.send(msg, **kwargs)
        except Exception as exc:
            print(f"[email] Failed to send new solicitud notification: {exc}")
            raise


async def send_delivery_act(to_email: str, item_name: str, serial: str, fecha_entrega: str, solicitud_codigo: str | None = None, empleado_name: str | None = None):
        """Enviar acta de entrega al empleado con formato HTML más completo."""
        msg = EmailMessage()
        subject = f"Acta de entrega - {item_name}"
        msg['Subject'] = subject
        msg['From'] = settings.smtp_user or 'no-reply@onboarding.local'
        msg['To'] = to_email

        plain = f"Se ha entregado el ítem {item_name} (serial: {serial}) en fecha {fecha_entrega}.\nSolicitud: {solicitud_codigo or '-'}\nRecibido por: {empleado_name or to_email}\n"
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
        msg.add_alternative(html, subtype='html')

        print(f"[email] Sending acta de entrega to {to_email}: {subject}")
        if _aiosmtplib is None:
            print("[email] aiosmtplib not available, skipping actual send")
            return

        kwargs = {
            'hostname': settings.smtp_host,
            'port': settings.smtp_port,
        }
        if settings.smtp_user and settings.smtp_password:
            if settings.smtp_port == 465:
                kwargs['use_tls'] = True
            else:
                kwargs['start_tls'] = True
            kwargs['username'] = settings.smtp_user
            kwargs['password'] = settings.smtp_password

        try:
            await _aiosmtplib.send(msg, **kwargs)
        except Exception as exc:
            print(f"[email] Failed to send acta de entrega: {exc}")
            raise
