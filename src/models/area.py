from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import String, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.settings.database import Base

if TYPE_CHECKING:
    from src.models.user import User
    from src.models.cargos import Cargo
    from src.models.gerencia import Gerencia
    
class Area(Base):
    __tablename__ = "areas"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    id_responsable: Mapped[int | None] = mapped_column(
        ForeignKey(
            "users.id",
            name="fk_areas_responsable_users",
            use_alter=True,
        ),
        nullable=True,
        index=True,
        unique=True,
    )
    id_gerencia: Mapped[int] = mapped_column(ForeignKey("gerencia.id"), nullable=False, index=True)
    state: Mapped[bool] = mapped_column(default=True, nullable=False)
    
    # 1:1 relationship with User (responsable)
    responsable: Mapped[Optional["User"]] = relationship(
        "User",
        back_populates="area_responsable",
        uselist=False,
        foreign_keys=[id_responsable],
    )

    # 1:N relationship with User (operators)
    operators: Mapped[List["User"]] = relationship("User", back_populates="area", foreign_keys="User.area_id")

    # 1:N relationship with Cargo
    cargos: Mapped[List["Cargo"]] = relationship("Cargo", back_populates="area")
    
    #N:1 relationship with Gerencia
    gerencia: Mapped["Gerencia"] = relationship("Gerencia", back_populates="areas")
