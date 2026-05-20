from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.item import Item
    from src.models.plantilla_onboarding import PlantillaOnboarding


class PlantillaItem(Base):
    __tablename__ = "plantilla_item"
    __table_args__ = (
        UniqueConstraint("plantilla_id", "item_id", name="uq_plantilla_item_item"),
        CheckConstraint("cantidad_solicitada > 0", name="ck_plantilla_item_cantidad_positiva"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    plantilla_id: Mapped[int] = mapped_column(
        ForeignKey("plantilla_onboarding.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    item_id: Mapped[int] = mapped_column(ForeignKey("items.id"), nullable=False, index=True)
    cantidad_solicitada: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    sla_dias: Mapped[int] = mapped_column(Integer, nullable=False)
    requiere_validacion_jefe: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    plantilla: Mapped["PlantillaOnboarding"] = relationship(
        "PlantillaOnboarding",
        back_populates="items",
    )
    item: Mapped["Item"] = relationship("Item")
