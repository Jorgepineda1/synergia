from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.activo_solicitud import ActivoSolicitud
    from src.models.historia_solicitud import HistoriaSolicitud
    from src.models.user import User


class Solicitud(Base):
    __tablename__ = "solicitudes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    codigo: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    descripcion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    estado: Mapped[str] = mapped_column(String(20), default="pendiente", nullable=False)
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    fecha_actualizacion: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    creado_por: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)

    usuario: Mapped["User"] = relationship("User", foreign_keys=[usuario_id])
    creador: Mapped["User"] = relationship("User", foreign_keys=[creado_por])
    activos: Mapped[List["ActivoSolicitud"]] = relationship("ActivoSolicitud", back_populates="solicitud")
    historial: Mapped[List["HistoriaSolicitud"]] = relationship("HistoriaSolicitud", back_populates="solicitud")
