from typing import TYPE_CHECKING
from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.user import User
    from src.models.area import Area

class Cargo(Base):
    __tablename__ = "cargos"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    area_id: Mapped[int] = mapped_column(ForeignKey("areas.id"), nullable=False, index=True)
    state: Mapped[bool] = mapped_column(default=True, nullable=False)

    # 1:N relationship with User
    users: Mapped[list["User"]] = relationship("User", back_populates="cargo")

    # N:1 relationship with Area
    area: Mapped["Area"] = relationship("Area", back_populates="cargos")