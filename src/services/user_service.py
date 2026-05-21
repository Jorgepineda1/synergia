from datetime import datetime

from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import OperationalError

from src.models.area import Area
from src.models.cargos import Cargo
from src.models.empleado import DocumentType, Empleado
from src.models.role import Role
from src.models.user import User
from src.schemas.user import UserUpdate
from src.services.role_service import get_role_by_id
from src.services.email import notify_registration_email
from src.settings.security import hash_password


USER_LOAD_OPTIONS = (
    selectinload(User.role),
    selectinload(User.empleado),
    selectinload(User.cargo).selectinload(Cargo.area),
)


def list_users_service(
    db: Session,
    *,
    area_ids: list[int] | None = None,
    role_ids: list[int] | None = None,
    cargo_ids: list[int] | None = None,
    gerencia_ids: list[int] | None = None,
    state: bool | None = None,
    is_active: bool | None = None,
    search: str | None = None,
) -> Page[User]:
    try:
        stmt = select(User).options(*USER_LOAD_OPTIONS).order_by(User.id)
        if area_ids or gerencia_ids:
            stmt = stmt.join(User.cargo)
        if area_ids:
            stmt = stmt.where(Cargo.area_id.in_(area_ids))
        if role_ids:
            stmt = stmt.where(User.role_id.in_(role_ids))
        if cargo_ids:
            stmt = stmt.where(User.cargo_id.in_(cargo_ids))
        if gerencia_ids:
            stmt = stmt.join(Cargo.area).where(Area.id_gerencia.in_(gerencia_ids))
        if state is not None:
            stmt = stmt.where(User.state == state)
        if is_active is not None:
            stmt = stmt.where(User.is_active == is_active)
        if search:
            stmt = stmt.where(User.full_name.ilike(f"%{search.strip()}%"))
        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar usuarios",
        ) from exc


def create_user(
    db: Session,
    *,
    username: str,
    email: str,
    password: str,
    full_name: str,
    is_active: bool = True,
    role_id: int,
    cargo_id: int | None = None,
    empleado_id: int | None = None,
    tipo_documento: DocumentType | None = None,
    numero_documento: str | None = None,
    jefe_id: int | None = None,
    send_registration_email: bool = True,
) -> User:
    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(status_code=409, detail="El username ya existe")
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="El email ya existe")

    role = get_role_by_id(db, role_id)
    empleado, cargo = _resolve_employee_for_user(
        db,
        role_name=role.name,
        full_name=full_name,
        email=email,
        cargo_id=cargo_id,
        empleado_id=empleado_id,
        tipo_documento=tipo_documento,
        numero_documento=numero_documento,
        jefe_id=jefe_id,
    )

    user = User(
        username=username,
        email=email,
        full_name=full_name,
        hashed_password=hash_password(password),
        is_active=is_active,
        email_verified_at=datetime.utcnow() if is_active else None,
        role=role,
        cargo=cargo,
        empleado=empleado,
    )

    db.add(user)
    db.flush()
    _ensure_single_area_operator(db, user)
    _sync_area_responsable_for_operator(db, user)
    db.commit()
    created = get_user_by_id(db, user.id)
    if send_registration_email and created.email_verified_at is not None:
        notify_registration_email(
            email=created.email,
            full_name=created.full_name,
            username=created.username,
            role_name=created.role.name if created.role else None,
        )
    return created


def update_user(
    db: Session,
    *,
    user_id: int,
    user_payload: UserUpdate
) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if user_payload.username and user_payload.username != user.username:
        if db.scalar(select(User).where(User.username == user_payload.username)):
            raise HTTPException(status_code=409, detail="El username ya existe")
        user.username = user_payload.username

    if user_payload.email and user_payload.email != user.email:
        if db.scalar(select(User).where(User.email == user_payload.email)):
            raise HTTPException(status_code=409, detail="El email ya existe")
        user.email = user_payload.email

    if user_payload.full_name is not None:
        user.full_name = user_payload.full_name

    if user_payload.is_active is not None:
        user.is_active = user_payload.is_active

    if user_payload.password is not None:
        user.hashed_password = hash_password(user_payload.password)

    if user_payload.role_id is not None:
        role = get_role_by_id(db, user_payload.role_id)
        if role is None:
            raise HTTPException(status_code=404, detail="Rol no encontrado")
        user.role = role
    else:
        role = user.role

    if user_payload.cargo_id is not None:
        cargo = db.scalar(select(Cargo).where(Cargo.id == user_payload.cargo_id))
        if cargo is None:
            raise HTTPException(status_code=404, detail="Cargo no encontrado")
        user.cargo = cargo
        if user.empleado is not None:
            user.empleado.cargo = cargo

    if user_payload.empleado_id is not None and user_payload.empleado_id != user.empleado_id:
        empleado = db.get(Empleado, user_payload.empleado_id)
        if empleado is None:
            raise HTTPException(status_code=404, detail="Empleado no encontrado")
        existing_user = db.scalar(select(User).where(User.empleado_id == empleado.id, User.id != user.id))
        if existing_user is not None:
            raise HTTPException(status_code=409, detail="El empleado ya está asociado a otro usuario")
        user.empleado = empleado
        user.cargo = empleado.cargo

    if role is not None and role.name == "ROOT":
        user.empleado = None
        user.cargo = None
    elif role is not None and user.empleado is None:
        if user_payload.empleado_id is None:
            raise HTTPException(
                status_code=400,
                detail="Los usuarios que no sean ROOT deben estar asociados a un empleado",
            )

    if user.empleado is not None:
        if user_payload.full_name is not None:
            user.empleado.nombre = user_payload.full_name
        if user_payload.email is not None:
            _ensure_unique_employee_email(db, email=user_payload.email, exclude_id=user.empleado.id)
            user.empleado.email = user_payload.email
        if user_payload.tipo_documento is not None:
            user.empleado.tipo_documento = user_payload.tipo_documento
        if user_payload.numero_documento is not None:
            existing_empleado = db.scalar(
                select(Empleado).where(
                    Empleado.numero_documento == user_payload.numero_documento,
                    Empleado.id != user.empleado.id,
                )
            )
            if existing_empleado is not None:
                raise HTTPException(status_code=409, detail="El número de documento ya existe")
            user.empleado.numero_documento = user_payload.numero_documento
        if user_payload.jefe_id is not None:
            jefe = db.get(Empleado, user_payload.jefe_id)
            if jefe is None:
                raise HTTPException(status_code=404, detail="Jefe no encontrado")
            if jefe.id == user.empleado.id:
                raise HTTPException(status_code=400, detail="Un empleado no puede ser su propio jefe")
            user.empleado.jefe = jefe

    db.flush()
    _ensure_single_area_operator(db, user)
    _sync_area_responsable_for_operator(db, user)

    db.commit()
    return get_user_by_id(db, user.id)


def delete_user(db: Session, *, user_id: int) -> None:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    user.state = False
    user.is_active = False
    _clear_area_responsable(db, user)
    db.commit()


def reactivate_user(db: Session, *, user_id: int) -> User:
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    user.state = True
    user.is_active = True
    db.flush()
    _ensure_single_area_operator(db, user)
    _sync_area_responsable_for_operator(db, user)
    db.commit()
    return get_user_by_id(db, user.id)


def get_user_by_id(db: Session, user_id: int) -> User:
    try:
        stmt = select(User).options(*USER_LOAD_OPTIONS).where(User.id == user_id)
        user = db.scalar(stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al obtener el usuario",
        ) from exc
    if user is None:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user


def _resolve_employee_for_user(
    db: Session,
    *,
    role_name: str,
    full_name: str,
    email: str,
    cargo_id: int | None,
    empleado_id: int | None,
    tipo_documento: DocumentType | None,
    numero_documento: str | None,
    jefe_id: int | None,
) -> tuple[Empleado | None, Cargo | None]:
    if role_name == "ROOT":
        return None, None

    empleado = _find_or_create_employee(
        db,
        full_name=full_name,
        email=email,
        cargo_id=cargo_id,
        empleado_id=empleado_id,
        tipo_documento=tipo_documento,
        numero_documento=numero_documento,
        jefe_id=jefe_id,
    )
    existing_user = db.scalar(select(User).where(User.empleado_id == empleado.id))
    if existing_user is not None:
        raise HTTPException(status_code=409, detail="El empleado ya está asociado a otro usuario")
    return empleado, empleado.cargo


def _find_or_create_employee(
    db: Session,
    *,
    full_name: str,
    email: str,
    cargo_id: int | None,
    empleado_id: int | None,
    tipo_documento: DocumentType | None,
    numero_documento: str | None,
    jefe_id: int | None,
) -> Empleado:
    jefe = _get_jefe(db, jefe_id)

    if empleado_id is not None:
        empleado = db.get(Empleado, empleado_id)
        if empleado is None:
            raise HTTPException(status_code=404, detail="Empleado no encontrado")
        if cargo_id is not None and empleado.cargo_id != cargo_id:
            raise HTTPException(status_code=409, detail="El cargo indicado no coincide con el empleado seleccionado")
        if jefe is not None and jefe.id == empleado.id:
            raise HTTPException(status_code=400, detail="Un empleado no puede ser su propio jefe")
        if jefe is not None:
            empleado.jefe = jefe
        empleado.nombre = full_name
        _ensure_unique_employee_email(db, email=email, exclude_id=empleado.id)
        empleado.email = email
        return empleado

    if cargo_id is None:
        raise HTTPException(status_code=400, detail="Los usuarios que no sean ROOT requieren cargo")
    if tipo_documento is None or numero_documento is None:
        raise HTTPException(
            status_code=400,
            detail="Los usuarios que no sean ROOT requieren tipo y número de documento para asociar o crear empleado",
        )

    cargo = db.scalar(select(Cargo).where(Cargo.id == cargo_id))
    if cargo is None:
        raise HTTPException(status_code=404, detail="Cargo no encontrado")

    empleado = db.scalar(select(Empleado).where(Empleado.numero_documento == numero_documento))
    if empleado is None:
        empleado = db.scalar(select(Empleado).where(Empleado.email == email))

    if empleado is not None:
        if empleado.cargo_id != cargo.id:
            empleado.cargo = cargo
        if jefe is not None:
            if jefe.id == empleado.id:
                raise HTTPException(status_code=400, detail="Un empleado no puede ser su propio jefe")
            empleado.jefe = jefe
        empleado.nombre = full_name
        _ensure_unique_employee_email(db, email=email, exclude_id=empleado.id)
        empleado.email = email
        if empleado.numero_documento != numero_documento:
            raise HTTPException(status_code=409, detail="Ya existe un empleado con ese email pero con otro documento")
        return empleado

    empleado = Empleado(
        nombre=full_name,
        tipo_documento=tipo_documento,
        numero_documento=numero_documento,
        email=email,
        cargo=cargo,
        jefe=jefe,
    )
    db.add(empleado)
    db.flush()
    return empleado


def _get_jefe(db: Session, jefe_id: int | None) -> Empleado | None:
    if jefe_id is None:
        return None
    jefe = db.get(Empleado, jefe_id)
    if jefe is None:
        raise HTTPException(status_code=404, detail="Jefe no encontrado")
    return jefe


def _ensure_unique_employee_email(db: Session, *, email: str, exclude_id: int | None = None) -> None:
    stmt = select(Empleado).where(Empleado.email == email)
    if exclude_id is not None:
        stmt = stmt.where(Empleado.id != exclude_id)
    existing = db.scalar(stmt)
    if existing is not None:
        raise HTTPException(status_code=409, detail="El email ya está asociado a otro empleado")


def _ensure_single_area_operator(db: Session, user: User) -> None:
    if user.role is None or user.role.name != "OPERADOR_AREA":
        return
    if user.cargo is None:
        raise HTTPException(status_code=400, detail="El operador de area requiere cargo")

    existing_operator = db.scalar(
        select(User)
        .join(User.role)
        .join(User.cargo)
        .where(
            Role.name == "OPERADOR_AREA",
            Cargo.area_id == user.cargo.area_id,
            User.id != user.id,
            User.state.is_(True),
            User.is_active.is_(True),
        )
    )
    if existing_operator is not None:
        raise HTTPException(
            status_code=409,
            detail="El area ya tiene un operador asignado",
        )


def _sync_area_responsable_for_operator(db: Session, user: User) -> None:
    if user.role is None or user.role.name != "OPERADOR_AREA":
        _clear_area_responsable(db, user)
        return
    if user.cargo is None:
        return

    area = db.get(Area, user.cargo.area_id)
    if area is None:
        raise HTTPException(status_code=404, detail="Area no encontrada")
    previous_area = db.scalar(
        select(Area).where(
            Area.id_responsable == user.id,
            Area.id != area.id,
        )
    )
    if previous_area is not None:
        previous_area.id_responsable = None
    if area.id_responsable is not None and area.id_responsable != user.id:
        raise HTTPException(status_code=409, detail="El area ya tiene un responsable asignado")
    area.id_responsable = user.id


def _clear_area_responsable(db: Session, user: User) -> None:
    area = db.scalar(select(Area).where(Area.id_responsable == user.id))
    if area is not None:
        area.id_responsable = None
