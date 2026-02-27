from typing import TYPE_CHECKING
from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.user import User
    from src.models.cargos import Cargo
    
class Area (Base):
    __tablename__ = "areas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    id_responsable: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    id_gerencia: Mapped[int] = mapped_column(ForeignKey("gerencia.id"), nullable=False, index=True)
    
    cargos: Mapped[list["Cargo"]] = relationship("Cargo", back_populates="area")
    responsable: Mapped["User"] = relationship("User", back_populates="area_responsable")
    gerencia: Mapped["Gerencia"] = relationship("Gerencia", back_populates="areas")