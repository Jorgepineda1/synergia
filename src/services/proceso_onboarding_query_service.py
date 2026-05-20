from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.bases import AbstractParams
from fastapi_pagination.ext.sqlalchemy import create_count_query, create_paginate_query, paginate
from sqlalchemy import and_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import Empleado
from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding
from src.models.user import User
from src.services.area_scope_service import get_user_area_employee_ids


PROCESO_ONBOARDING_LOAD_OPTIONS = (
    selectinload(ProcesoOnboarding.empleado)
    .selectinload(Empleado.cargo)
    .selectinload(Cargo.area)
    .selectinload(Area.gerencia),
    selectinload(ProcesoOnboarding.empleado).selectinload(Empleado.jefe),
)

JEFE_ONBOARDING_LOAD_OPTIONS = PROCESO_ONBOARDING_LOAD_OPTIONS + (
    joinedload(ProcesoOnboarding.especificacion_tecnica),
)


def list_procesos_onboarding_service(
    db: Session,
    *,
    search: str | None = None,
) -> Page[ProcesoOnboarding]:
    stmt = (
        select(ProcesoOnboarding)
        .options(*PROCESO_ONBOARDING_LOAD_OPTIONS)
        .join(ProcesoOnboarding.empleado)
    )
    if search:
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            ProcesoOnboarding.codigo_proceso.ilike(term)
            | Empleado.nombre.ilike(term)
            | Empleado.numero_documento.ilike(term)
        )
    stmt = stmt.order_by(ProcesoOnboarding.fecha_creacion.desc(), ProcesoOnboarding.id.desc())
    return paginate(db, stmt)


def get_proceso_onboarding_by_id_service(db: Session, proceso_id: int) -> ProcesoOnboarding:
    stmt = (
        select(ProcesoOnboarding)
        .options(*PROCESO_ONBOARDING_LOAD_OPTIONS)
        .where(ProcesoOnboarding.id == proceso_id)
    )
    proceso = db.scalar(stmt)
    if proceso is None:
        raise HTTPException(status_code=404, detail="Proceso de onboarding no encontrado")
    return proceso


def list_procesos_onboarding_area_service(
    db: Session,
    user: User,
    estado: str | None = None,
) -> Page[ProcesoOnboarding]:
    employee_ids = get_user_area_employee_ids(db, user)
    if not employee_ids:
        raise HTTPException(status_code=404, detail="El área no tiene empleados asignados")

    stmt = (
        select(ProcesoOnboarding)
        .options(*PROCESO_ONBOARDING_LOAD_OPTIONS)
        .where(ProcesoOnboarding.empleado_id.in_(employee_ids))
        .order_by(ProcesoOnboarding.fecha_creacion.desc())
    )

    if estado:
        stmt = stmt.where(ProcesoOnboarding.estado == estado.lower())

    return paginate(db, stmt)


def get_proceso_onboarding_area_service(
    db: Session,
    user: User,
    proceso_id: int,
) -> ProcesoOnboarding:
    employee_ids = get_user_area_employee_ids(db, user)
    proceso = db.scalar(
        select(ProcesoOnboarding)
        .options(*PROCESO_ONBOARDING_LOAD_OPTIONS)
        .where(
            and_(
                ProcesoOnboarding.id == proceso_id,
                ProcesoOnboarding.empleado_id.in_(employee_ids),
            )
        )
    )
    if proceso is None:
        raise HTTPException(
            status_code=404,
            detail="Proceso de onboarding no encontrado en tu área",
        )
    return proceso


def get_proceso_onboarding_by_empleado_area_service(
    db: Session,
    user: User,
    empleado_id: int,
) -> ProcesoOnboarding | None:
    if empleado_id not in get_user_area_employee_ids(db, user):
        raise HTTPException(status_code=403, detail="El empleado no pertenece a tu área")

    stmt = (
        select(ProcesoOnboarding)
        .options(*PROCESO_ONBOARDING_LOAD_OPTIONS)
        .where(
            and_(
                ProcesoOnboarding.empleado_id == empleado_id,
                ProcesoOnboarding.estado != EstadoProcesoOnboarding.CERRADO,
            )
        )
        .order_by(ProcesoOnboarding.fecha_creacion.desc())
    )
    return db.scalar(stmt)


def list_procesos_onboarding_equipo_rows(
    db: Session,
    user: User,
    params: AbstractParams,
    *,
    estado: str | None = None,
    search: str | None = None,
) -> tuple[list[ProcesoOnboarding], int]:
    jefe_id = get_jefe_empleado_id(db, user)
    stmt = select_onboarding_equipo_jefe(jefe_id, estado=estado, search=search)
    total = int(db.scalar(create_count_query(stmt)) or 0)
    rows = db.scalars(create_paginate_query(stmt, params)).unique().all()
    return list(rows), total


def get_proceso_onboarding_equipo_service(
    db: Session,
    user: User,
    proceso_id: int,
) -> ProcesoOnboarding:
    jefe_id = get_jefe_empleado_id(db, user)
    return get_proceso_accesible_por_jefe(db, proceso_id, jefe_id)


def get_jefe_empleado_id(db: Session, user: User) -> int:
    if user.empleado_id is None:
        raise HTTPException(
            status_code=403,
            detail="Tu usuario debe estar vinculado a un empleado para usar el modulo de jefe de area",
        )
    empleado = db.get(Empleado, user.empleado_id)
    if empleado is None:
        raise HTTPException(
            status_code=403,
            detail="No se encontro el registro de empleado asociado a tu usuario",
        )
    return empleado.id


def get_proceso_accesible_por_jefe(
    db: Session,
    proceso_id: int,
    jefe_empleado_id: int,
) -> ProcesoOnboarding:
    proceso = db.scalar(
        select(ProcesoOnboarding)
        .options(*JEFE_ONBOARDING_LOAD_OPTIONS)
        .join(Empleado, ProcesoOnboarding.empleado_id == Empleado.id)
        .where(
            ProcesoOnboarding.id == proceso_id,
            Empleado.jefe_id == jefe_empleado_id,
        )
    )
    if proceso is None:
        raise HTTPException(
            status_code=404,
            detail="Proceso de onboarding no encontrado o no pertenece a tu equipo",
        )
    return proceso


def select_onboarding_equipo_jefe(
    jefe_id: int,
    *,
    estado: str | None = None,
    search: str | None = None,
):
    stmt = (
        select(ProcesoOnboarding)
        .options(*JEFE_ONBOARDING_LOAD_OPTIONS)
        .join(Empleado, ProcesoOnboarding.empleado_id == Empleado.id)
        .where(Empleado.jefe_id == jefe_id)
        .order_by(ProcesoOnboarding.fecha_creacion.desc(), ProcesoOnboarding.id.desc())
    )

    if estado:
        try:
            estado_enum = EstadoProcesoOnboarding(estado.lower())
        except ValueError as exc:
            raise HTTPException(
                status_code=400,
                detail="Estado invalido. Use registrado, en_proceso o cerrado",
            ) from exc
        stmt = stmt.where(ProcesoOnboarding.estado == estado_enum)

    if search:
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            ProcesoOnboarding.codigo_proceso.ilike(term)
            | Empleado.nombre.ilike(term)
            | Empleado.numero_documento.ilike(term)
        )

    return stmt
