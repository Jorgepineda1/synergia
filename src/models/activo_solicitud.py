from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.activo import Activo
    from src.models.solicitud import Solicitud


class ActivoSolicitud(Base):
    __tablename__ = "activo_solicitud"

    id: Mapped[int] = mapped_column(primary_key=True)
    solicitud_id: Mapped[int] = mapped_column(ForeignKey("solicitudes.id"), index=True, nullable=False)
    activo_id: Mapped[int] = mapped_column(ForeignKey("activos.id"), index=True, nullable=False)

    solicitud: Mapped["Solicitud"] = relationship("Solicitud", back_populates="activos")
    activo: Mapped["Activo"] = relationship("Activo", back_populates="solicitudes")
