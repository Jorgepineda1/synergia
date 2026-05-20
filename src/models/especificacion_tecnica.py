from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.proceso_onboarding import ProcesoOnboarding
    from src.models.user import User


class EspecificacionTecnica(Base):
    __tablename__ = "especificacion_tecnica"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    onboarding_id: Mapped[int] = mapped_column(
        "id_onboarding",
        ForeignKey("procesos_onboarding.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    tipo_computador: Mapped[str | None] = mapped_column(String(30), nullable=True)
    licencias_software: Mapped[dict[str, Any] | list[Any] | None] = mapped_column(
        JSONB,
        nullable=True,
    )
    tallas_uniforme: Mapped[dict[str, Any] | list[Any] | None] = mapped_column(
        JSONB,
        nullable=True,
    )
    observaciones: Mapped[str | None] = mapped_column(Text, nullable=True)
    fecha_registro: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
    )
    usuario_jefe_id: Mapped[int] = mapped_column(
        "id_usuario_jefe",
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    proceso: Mapped["ProcesoOnboarding"] = relationship(
        "ProcesoOnboarding",
        back_populates="especificacion_tecnica",
    )
    usuario_jefe: Mapped["User"] = relationship(
        "User",
        foreign_keys=[usuario_jefe_id],
    )
