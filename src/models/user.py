from typing import Optional, TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.role import Role
    from src.models.cargos import Cargo
    from src.models.area import Area

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    role_id: Mapped[int] = mapped_column(ForeignKey("roles.id"), index=True)
    cargo_id: Mapped[int] = mapped_column(ForeignKey("cargos.id"), index=True)

    role: Mapped["Role"] = relationship("Role", back_populates="users")
    cargo: Mapped["Cargo"] = relationship("Cargo", back_populates="users")
    
    area_responsable: Mapped["Area"] = relationship("Area", back_populates="responsable")
