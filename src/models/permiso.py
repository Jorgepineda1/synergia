from typing import TYPE_CHECKING, List
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.role import Role
class Permiso(Base):
    __tablename__ = "permisos"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    state: Mapped[bool] = mapped_column(default=True, nullable=False)

    #N:M relationship with Role
    roles: Mapped[List["Role"]] = relationship("Role", secondary="role_permisos", back_populates="permisos")