from enum import Enum
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Enum as SAEnum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.cargos import Cargo
    from src.models.proceso_onboarding import ProcesoOnboarding
    from src.models.user import User


class DocumentType(str, Enum):
    DNI = "DNI"
    PASAPORTE = "Pasaporte"
    CARNET_EXTRANJERIA = "Carnet de Extranjería"
    CC = "Cédula de Ciudadanía"
    CE = "Cédula de Extranjería"
    NUPI = "Número Único de Identificación Personal"


class Empleado(Base):
    __tablename__ = "empleados"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    tipo_documento: Mapped[DocumentType] = mapped_column(
        SAEnum(
            DocumentType,
            name="document_type",
            values_callable=lambda enum_cls: [member.value for member in enum_cls],
        ),
        nullable=False,
    )
    numero_documento: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    cargo_id: Mapped[int] = mapped_column(ForeignKey("cargos.id"), index=True, nullable=False)
    jefe_id: Mapped[int | None] = mapped_column(ForeignKey("empleados.id"), index=True, nullable=True)

    cargo: Mapped["Cargo"] = relationship("Cargo", back_populates="empleados")
    # Self-referential relationship for jefe-subordinados
    jefe: Mapped[Optional["Empleado"]] = relationship(
        "Empleado",
        remote_side="Empleado.id",
        back_populates="subordinados",
        foreign_keys=[jefe_id],
    )
    # Empleado puede tener múltiples subordinados, pero cada subordinado tiene un solo jefe
    subordinados: Mapped[list["Empleado"]] = relationship(
        "Empleado",
        back_populates="jefe",
        foreign_keys=[jefe_id],
    )
    # Relación 1:1 con User (opcional)
    usuario: Mapped[Optional["User"]] = relationship("User", back_populates="empleado", uselist=False)
    procesos_onboarding: Mapped[list["ProcesoOnboarding"]] = relationship(
        "ProcesoOnboarding",
        back_populates="empleado",
    )
