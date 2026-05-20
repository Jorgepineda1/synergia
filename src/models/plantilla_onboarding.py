from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Date, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.cargos import Cargo
    from src.models.plantilla_item import PlantillaItem
    from src.models.proceso_onboarding import ProcesoOnboarding


class PlantillaOnboarding(Base):
    __tablename__ = "plantilla_onboarding"
    __table_args__ = (
        UniqueConstraint("cargo_id", "version", name="uq_plantilla_onboarding_cargo_version"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    cargo_id: Mapped[int] = mapped_column(ForeignKey("cargos.id"), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    vigente_desde: Mapped[date] = mapped_column(Date, nullable=False)
    vigente_hasta: Mapped[date | None] = mapped_column(Date, nullable=True)
    activa: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    cargo: Mapped["Cargo"] = relationship("Cargo")
    items: Mapped[list["PlantillaItem"]] = relationship(
        "PlantillaItem",
        back_populates="plantilla",
        cascade="all, delete-orphan",
    )
    procesos: Mapped[list["ProcesoOnboarding"]] = relationship(
        "ProcesoOnboarding",
        back_populates="plantilla",
    )
