from typing import TYPE_CHECKING, List, Optional

from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.activo_solicitud import ActivoSolicitud
    from src.models.area import Area
    from src.models.historia_solicitud import HistoriaSolicitud
    from src.models.proceso_onboarding import ProcesoOnboarding
    from src.models.solicitud_item import SolicitudItem
    from src.models.user import User


class Solicitud(Base):
    __tablename__ = "solicitudes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    codigo: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    onboarding_id: Mapped[int | None] = mapped_column(
        ForeignKey("procesos_onboarding.id"),
        index=True,
        nullable=True,
    )
    area_id: Mapped[int | None] = mapped_column(ForeignKey("areas.id"), index=True, nullable=True)
    descripcion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    estado: Mapped[str] = mapped_column(String(20), default="pendiente", nullable=False)
    fecha_limite: Mapped[date | None] = mapped_column(Date, nullable=True)
    fecha_entrega: Mapped[date | None] = mapped_column(Date, nullable=True)
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    fecha_actualizacion: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    responsable_asignado: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    operator_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)  # For area operator
    usuario_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)
    creado_por: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False)

    usuario: Mapped["User"] = relationship("User", foreign_keys=[usuario_id])
    creador: Mapped["User"] = relationship("User", foreign_keys=[creado_por])
    responsable: Mapped["User | None"] = relationship("User", foreign_keys=[responsable_asignado])
    operator: Mapped["User | None"] = relationship("User", foreign_keys=[operator_id])  # For area operator
    proceso: Mapped["ProcesoOnboarding | None"] = relationship(
        "ProcesoOnboarding",
        back_populates="solicitudes",
    )
    area: Mapped["Area | None"] = relationship("Area")
    items: Mapped[list["SolicitudItem"]] = relationship(
        "SolicitudItem",
        back_populates="solicitud",
        cascade="all, delete-orphan",
    )
    activos: Mapped[List["ActivoSolicitud"]] = relationship("ActivoSolicitud", back_populates="solicitud")
    historial: Mapped[List["HistoriaSolicitud"]] = relationship("HistoriaSolicitud", back_populates="solicitud")
