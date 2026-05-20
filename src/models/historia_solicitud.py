from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.solicitud import Solicitud
    from src.models.user import User


class HistoriaSolicitud(Base):
    __tablename__ = "historia_solicitudes"

    id: Mapped[int] = mapped_column(primary_key=True)
    solicitud_id: Mapped[int] = mapped_column(ForeignKey("solicitudes.id"), index=True, nullable=False)
    estado_anterior: Mapped[str] = mapped_column(String(20), nullable=False)
    estado_nuevo: Mapped[str] = mapped_column(String(20), nullable=False)
    fecha_cambio: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    observacion: Mapped[str | None] = mapped_column(Text, nullable=True)

    solicitud: Mapped["Solicitud"] = relationship("Solicitud", back_populates="historial")
    usuario: Mapped["User"] = relationship("User")
