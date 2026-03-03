from typing import List, TYPE_CHECKING

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.area import Area

class Gerencia(Base):
    __tablename__ = "gerencia"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    state: Mapped[bool] = mapped_column(default=True, nullable=False)
    
    #1:N relationship with Area
    areas: Mapped[List["Area"]] = relationship("Area", back_populates="gerencia")
