from typing import TYPE_CHECKING, List
from sqlalchemy import String, Table, Column, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.user import User
    from src.models.permiso import Permiso

roles_permisos = Table(
    "role_permisos",
    Base.metadata,
    Column("role_id", Integer, ForeignKey("roles.id"), primary_key=True),
    Column("permiso_id", Integer, ForeignKey("permisos.id"), primary_key=True)
)

class Role(Base):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    state: Mapped[bool] = mapped_column(default=True, nullable=False) 
    
    #N:M relationship with Permiso
    permisos: Mapped[List["Permiso"]] = relationship("Permiso", secondary=roles_permisos, back_populates="roles")

    
    #1:N relationship with User
    users: Mapped[List["User"]] = relationship("User", back_populates="role")
