from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi_pagination import Page
from sqlalchemy.orm import Session

from src.dependencies.deps import get_current_user, require_permissions, require_roles
from src.models.user import User
from src.schemas.empleado import EmpleadoCreate, EmpleadoRead, EmpleadoUpdate
from src.services.empleado_service import (
    create_empleado_service,
    delete_empleado_service,
    get_current_empleado_service,
    get_empleado_area_service,
    get_empleado_by_id_service,
    list_empleados_service,
    list_empleados_area_service,
    list_subordinados_service,
    update_empleado_service,
)
from src.settings.database import get_db


router = APIRouter()


@router.get("/current", response_model=EmpleadoRead)
def get_current_empleado(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> EmpleadoRead:
    return get_current_empleado_service(db, user=current_user)


@router.get("/all", response_model=Page[EmpleadoRead])
def list_empleados(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_roles("ROOT"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    cargo_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    jefe_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
) -> Page[EmpleadoRead]:
    empleados = list_empleados_service(
        db,
        area_ids=area_ids,
        cargo_ids=cargo_ids,
        gerencia_ids=gerencia_ids,
        jefe_ids=jefe_ids,
        search=search,
    )
    if not empleados.items:
        raise HTTPException(status_code=404, detail="No se encontraron empleados")
    return empleados


@router.get("/", response_model=Page[EmpleadoRead])
def list_empleados_visible(
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_permissions("empleados.read"))],
    area_ids: Annotated[list[int] | None, Query()] = None,
    cargo_ids: Annotated[list[int] | None, Query()] = None,
    gerencia_ids: Annotated[list[int] | None, Query()] = None,
    jefe_ids: Annotated[list[int] | None, Query()] = None,
    search: str | None = None,
) -> Page[EmpleadoRead]:
    empleados = list_empleados_service(
        db,
        area_ids=area_ids,
        cargo_ids=cargo_ids,
        gerencia_ids=gerencia_ids,
        jefe_ids=jefe_ids,
        search=search,
    )
    if not empleados.items:
        raise HTTPException(status_code=404, detail="No se encontraron empleados")
    return empleados


@router.get("/area", response_model=Page[EmpleadoRead])
def list_empleados_area(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
    search: str | None = Query(None, description="Buscar por nombre, email o documento"),
) -> Page[EmpleadoRead]:
    return list_empleados_area_service(db, current_user, search=search)


@router.get("/area/{empleado_id}", response_model=EmpleadoRead)
def get_empleado_area(
    empleado_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("OPERADOR_AREA"))],
) -> EmpleadoRead:
    return get_empleado_area_service(db, current_user, empleado_id)


@router.get("/subordinados", response_model=Page[EmpleadoRead])
def list_subordinados(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(require_roles("ROOT", "JEFE_INMEDIATO"))],
) -> Page[EmpleadoRead]:
    return list_subordinados_service(db, current_user)


@router.get("/{empleado_id}", response_model=EmpleadoRead)
def get_empleado(
    empleado_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_permissions("empleados.read"))],
) -> EmpleadoRead:
    return get_empleado_by_id_service(db, empleado_id)


@router.post("/", response_model=EmpleadoRead, status_code=201)
def create_empleado(
    payload: EmpleadoCreate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_permissions("empleados.create"))],
) -> EmpleadoRead:
    return create_empleado_service(db, payload)


@router.put("/{empleado_id}", response_model=EmpleadoRead)
def update_empleado(
    empleado_id: int,
    payload: EmpleadoUpdate,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_permissions("empleados.update"))],
) -> EmpleadoRead:
    return update_empleado_service(db, empleado_id, payload)


@router.delete("/{empleado_id}", status_code=204)
def delete_empleado(
    empleado_id: int,
    db: Annotated[Session, Depends(get_db)],
    _: Annotated[User, Depends(require_permissions("empleados.delete"))],
) -> None:
    return delete_empleado_service(db, empleado_id)
