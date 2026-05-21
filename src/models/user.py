from typing import Optional, TYPE_CHECKING
from uuid import UUID

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.empleado import Empleado
    from src.models.email_verification_token import EmailVerificationToken
    from src.models.role import Role
    from src.models.cargos import Cargo
    from src.models.area import Area

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    # Supabase auth lives in the external `auth` schema, so we keep the DB-level
    # foreign key in Alembic/SQL and avoid declaring it in ORM metadata.
    auth_user_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        unique=True,
        index=True,
        nullable=True,
    )
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"), index=True, nullable=False)
    cargo_id: Mapped[int | None] = mapped_column(ForeignKey("cargos.id"), index=True, nullable=True)
    empleado_id: Mapped[int | None] = mapped_column(ForeignKey("empleados.id"), unique=True, index=True, nullable=True)
    area_id: Mapped[int | None] = mapped_column(ForeignKey("areas.id"), index=True, nullable=True)  # For operators
    state: Mapped[bool] = mapped_column(default=True, nullable=False)
    email_verified_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # N:1 relationship with Role
    role: Mapped["Role"] = relationship("Role", back_populates="users")

    # N:1 relationship with Cargo
    cargo: Mapped[Optional["Cargo"]] = relationship("Cargo", back_populates="users")

    # 1:1 relationship with Empleado
    empleado: Mapped[Optional["Empleado"]] = relationship("Empleado", back_populates="usuario")
    verification_tokens: Mapped[list["EmailVerificationToken"]] = relationship(
        "EmailVerificationToken",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    
    # N:1 relationship with Area (for operators)
    area: Mapped[Optional["Area"]] = relationship("Area", back_populates="operators", foreign_keys=[area_id])
    
    # 1:1 relationship with Area (responsable)
    area_responsable: Mapped[Optional["Area"]] = relationship("Area", back_populates="responsable", foreign_keys="Area.id_responsable")
