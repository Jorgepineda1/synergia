from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, Date, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.item import Item
    from src.models.solicitud import Solicitud


class SolicitudItem(Base):
    __tablename__ = "solicitud_items"
    __table_args__ = (
        CheckConstraint("cantidad_solicitada > 0", name="ck_solicitud_items_cantidad_positiva"),
        UniqueConstraint("solicitud_id", "item_id", name="uq_solicitud_items_item"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    solicitud_id: Mapped[int] = mapped_column(
        ForeignKey("solicitudes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    item_id: Mapped[int] = mapped_column(ForeignKey("items.id"), nullable=False, index=True)
    cantidad_solicitada: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    estado: Mapped[str] = mapped_column(String(20), default="pendiente", nullable=False)
    fecha_limite: Mapped[date | None] = mapped_column(Date, nullable=True)
    fecha_entrega: Mapped[date | None] = mapped_column(Date, nullable=True)
    requiere_validacion_jefe: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    observaciones: Mapped[str | None] = mapped_column(Text, nullable=True)

    solicitud: Mapped["Solicitud"] = relationship("Solicitud", back_populates="items")
    item: Mapped["Item"] = relationship("Item")
