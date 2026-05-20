from datetime import date, datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import Date, DateTime, Enum as SAEnum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.empleado import Empleado
    from src.models.especificacion_tecnica import EspecificacionTecnica
    from src.models.plantilla_onboarding import PlantillaOnboarding
    from src.models.solicitud import Solicitud


class EstadoProcesoOnboarding(str, Enum):
    REGISTRADO = "registrado"
    EN_PROCESO = "en_proceso"
    CERRADO = "cerrado"


class ProcesoOnboarding(Base):
    __tablename__ = "procesos_onboarding"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    codigo_proceso: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    empleado_id: Mapped[int] = mapped_column(ForeignKey("empleados.id"), nullable=False, index=True)
    plantilla_id: Mapped[int | None] = mapped_column(
        ForeignKey("plantilla_onboarding.id"),
        nullable=True,
        index=True,
    )
    fecha_ingreso: Mapped[date] = mapped_column(Date, nullable=False)
    fecha_creacion: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    estado: Mapped[EstadoProcesoOnboarding] = mapped_column(
        SAEnum(
            EstadoProcesoOnboarding,
            name="estado_proceso_onboarding",
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
        ),
        default=EstadoProcesoOnboarding.REGISTRADO,
        nullable=False,
    )
    fecha_cierre: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    empleado: Mapped["Empleado"] = relationship("Empleado", back_populates="procesos_onboarding")
    plantilla: Mapped["PlantillaOnboarding | None"] = relationship(
        "PlantillaOnboarding",
        back_populates="procesos",
    )
    especificacion_tecnica: Mapped["EspecificacionTecnica | None"] = relationship(
        "EspecificacionTecnica",
        back_populates="proceso",
        uselist=False,
    )
    solicitudes: Mapped[list["Solicitud"]] = relationship(
        "Solicitud",
        back_populates="proceso",
    )
