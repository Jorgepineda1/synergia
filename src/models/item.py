from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.activo import Activo
    from src.models.area import Area


class Item(Base):
    __tablename__ = "items"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    descripcion: Mapped[str | None] = mapped_column(Text, nullable=True)
    tipo_item: Mapped[str | None] = mapped_column(String(50), nullable=True)
    requiere_serial: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    area_id: Mapped[int] = mapped_column(ForeignKey("areas.id"), nullable=False, index=True)
    activo: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    area: Mapped["Area"] = relationship("Area")
    activos: Mapped[list["Activo"]] = relationship("Activo", back_populates="item")
