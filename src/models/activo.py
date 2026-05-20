from typing import TYPE_CHECKING, List

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.activo_solicitud import ActivoSolicitud
    from src.models.item import Item


class Activo(Base):
    __tablename__ = "activos"

    id: Mapped[int] = mapped_column(primary_key=True)
    item_id: Mapped[int] = mapped_column(ForeignKey("items.id"), nullable=False, index=True)
    serial: Mapped[str | None] = mapped_column(String(100), unique=True, nullable=True)
    estado: Mapped[str] = mapped_column(String(20), default="disponible", nullable=False)

    item: Mapped["Item"] = relationship("Item", back_populates="activos")
    solicitudes: Mapped[List["ActivoSolicitud"]] = relationship("ActivoSolicitud", back_populates="activo")
