from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import OperationalError

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import Empleado
from src.models.user import User
from src.schemas.empleado import EmpleadoCreate, EmpleadoUpdate
from src.services.area_scope_service import get_user_area, get_user_area_employee_ids


EMPLEADO_LOAD_OPTIONS = (
    selectinload(Empleado.cargo).selectinload(Cargo.area),
    selectinload(Empleado.jefe),
)


def list_empleados_service(
    db: Session,
    *,
    area_ids: list[int] | None = None,
    cargo_ids: list[int] | None = None,
    gerencia_ids: list[int] | None = None,
    jefe_ids: list[int] | None = None,
    search: str | None = None,
) -> Page[Empleado]:
    try:
        stmt = select(Empleado).options(*EMPLEADO_LOAD_OPTIONS).order_by(Empleado.id)
        if area_ids or gerencia_ids:
            stmt = stmt.join(Empleado.cargo)
        if area_ids:
            stmt = stmt.where(Cargo.area_id.in_(area_ids))
        if cargo_ids:
            stmt = stmt.where(Empleado.cargo_id.in_(cargo_ids))
        if gerencia_ids:
            stmt = stmt.join(Cargo.area).where(Area.id_gerencia.in_(gerencia_ids))
        if jefe_ids:
            stmt = stmt.where(Empleado.jefe_id.in_(jefe_ids))
        if search:
            term = f"%{search.strip()}%"
            stmt = stmt.where(
                Empleado.nombre.ilike(term)
                | Empleado.email.ilike(term)
                | Empleado.numero_documento.ilike(term)
            )
        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar empleados",
        ) from exc


def get_empleado_by_id_service(db: Session, empleado_id: int) -> Empleado:
    try:
        stmt = select(Empleado).options(*EMPLEADO_LOAD_OPTIONS).where(Empleado.id == empleado_id)
        empleado = db.scalar(stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al obtener el empleado",
        ) from exc
    if empleado is None:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    return empleado


def get_current_empleado_service(db: Session, *, user: User) -> Empleado:
    if user.empleado_id is None:
        raise HTTPException(status_code=404, detail="El usuario no tiene un empleado asociado")
    return get_empleado_by_id_service(db, user.empleado_id)


def list_empleados_area_service(
    db: Session,
    user: User,
    search: str | None = None,
) -> Page[Empleado]:
    try:
        area = get_user_area(db, user)
        stmt = (
            select(Empleado)
            .options(*EMPLEADO_LOAD_OPTIONS)
            .join(Cargo)
            .where(Cargo.area_id == area.id)
            .order_by(Empleado.nombre)
        )

        if search:
            search_term = f"%{search.strip()}%"
            stmt = stmt.where(
                Empleado.nombre.ilike(search_term)
                | Empleado.email.ilike(search_term)
                | Empleado.numero_documento.ilike(search_term)
            )

        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar empleados del área",
        ) from exc


def get_empleado_area_service(
    db: Session,
    user: User,
    empleado_id: int,
) -> Empleado:
    if empleado_id not in get_user_area_employee_ids(db, user):
        raise HTTPException(status_code=404, detail="El empleado no pertenece a tu área")
    return get_empleado_by_id_service(db, empleado_id)


def list_subordinados_service(db: Session, user: User) -> Page[Empleado]:
    if user.empleado_id is None:
        raise HTTPException(
            status_code=403,
            detail="Tu usuario debe estar vinculado a un empleado para usar el modulo de jefe de area",
        )
    try:
        stmt = (
            select(Empleado)
            .options(*EMPLEADO_LOAD_OPTIONS)
            .where(Empleado.jefe_id == user.empleado_id)
            .order_by(Empleado.nombre)
        )
        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar subordinados",
        ) from exc


def create_empleado_service(db: Session, payload: EmpleadoCreate) -> Empleado:
    if db.scalar(select(Empleado).where(Empleado.numero_documento == payload.numero_documento)):
        raise HTTPException(status_code=409, detail="El número de documento ya existe")
    if db.scalar(select(Empleado).where(Empleado.email == payload.email)):
        raise HTTPException(status_code=409, detail="El email ya está asociado a otro empleado")

    cargo = db.get(Cargo, payload.cargo_id)
    if cargo is None or not cargo.state:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    jefe = _get_jefe(db, payload.jefe_id)

    empleado = Empleado(
        nombre=payload.nombre,
        tipo_documento=payload.tipo_documento,
        numero_documento=payload.numero_documento,
        email=payload.email,
        cargo=cargo,
        jefe=jefe,
    )
    db.add(empleado)
    db.commit()
    return get_empleado_by_id_service(db, empleado.id)


def update_empleado_service(db: Session, empleado_id: int, payload: EmpleadoUpdate) -> Empleado:
    empleado = db.get(Empleado, empleado_id)
    if empleado is None:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")

    if payload.nombre is not None:
        empleado.nombre = payload.nombre

    if payload.tipo_documento is not None:
        empleado.tipo_documento = payload.tipo_documento

    if payload.numero_documento is not None and payload.numero_documento != empleado.numero_documento:
        existing = db.scalar(
            select(Empleado).where(
                Empleado.numero_documento == payload.numero_documento,
                Empleado.id != empleado_id,
            )
        )
        if existing is not None:
            raise HTTPException(status_code=409, detail="El número de documento ya existe")
        empleado.numero_documento = payload.numero_documento

    if payload.email is not None and payload.email != empleado.email:
        existing = db.scalar(select(Empleado).where(Empleado.email == payload.email, Empleado.id != empleado_id))
        if existing is not None:
            raise HTTPException(status_code=409, detail="El email ya está asociado a otro empleado")
        empleado.email = payload.email

    if payload.cargo_id is not None:
        cargo = db.get(Cargo, payload.cargo_id)
        if cargo is None or not cargo.state:
            raise HTTPException(status_code=404, detail="Cargo no encontrado")
        empleado.cargo = cargo

    if payload.jefe_id is not None:
        jefe = _get_jefe(db, payload.jefe_id)
        if jefe.id == empleado.id:
            raise HTTPException(status_code=400, detail="Un empleado no puede ser su propio jefe")
        empleado.jefe = jefe

    if empleado.usuario is not None:
        empleado.usuario.full_name = empleado.nombre
        empleado.usuario.email = empleado.email
        empleado.usuario.cargo = empleado.cargo

    db.commit()
    return get_empleado_by_id_service(db, empleado.id)


def delete_empleado_service(db: Session, empleado_id: int) -> None:
    empleado = db.get(Empleado, empleado_id)
    if empleado is None:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")
    if empleado.usuario is not None:
        raise HTTPException(status_code=409, detail="No se puede eliminar un empleado asociado a un usuario")
    db.delete(empleado)
    db.commit()


def _get_jefe(db: Session, jefe_id: int | None) -> Empleado | None:
    if jefe_id is None:
        return None
    jefe = db.get(Empleado, jefe_id)
    if jefe is None:
        raise HTTPException(status_code=404, detail="Jefe no encontrado")
    return jefe
