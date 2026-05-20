from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from src.dependencies.deps import require_roles
from src.models.user import User
from src.schemas.especificacion_tecnica import EspecificacionTecnicaRead, EspecificacionTecnicaUpsert
from src.services.especificacion_tecnica_service import upsert_especificacion_tecnica_service
from src.settings.database import get_db


router = APIRouter()


@router.put("/onboarding/{proceso_id}", response_model=EspecificacionTecnicaRead)
def upsert_especificacion_tecnica(
    proceso_id: int,
    payload: EspecificacionTecnicaUpsert,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "JEFE_INMEDIATO"))],
) -> EspecificacionTecnicaRead:
    row = upsert_especificacion_tecnica_service(
        db,
        current_user,
        proceso_id,
        tipo_computador=payload.tipo_computador,
        licencias_software=payload.licencias_software,
        tallas_uniforme=payload.tallas_uniforme,
        observaciones=payload.observaciones,
    )
    return EspecificacionTecnicaRead.model_validate(row)
