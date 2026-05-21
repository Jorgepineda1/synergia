from datetime import date, datetime, timedelta
from itertools import groupby

from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import OperationalError

from src.models.area import Area
from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud
from src.models.empleado import Empleado
from src.models.historia_solicitud import HistoriaSolicitud
from src.models.item import Item
from src.models.plantilla_item import PlantillaItem
from src.models.plantilla_onboarding import PlantillaOnboarding
from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding
from src.models.role import Role
from src.models.solicitud import Solicitud
from src.models.solicitud_item import SolicitudItem
from src.models.user import User
from src.schemas.solicitud import SolicitudCreate, SolicitudEstadoEnum, SolicitudItemCreate, SolicitudItemUpdate
from src.services.area_scope_service import get_user_area, get_user_area_employee_ids
from src.services.solicitud_codigo import (
    build_onboarding_solicitud_codigo,
    generate_unique_solicitud_codigo,
    normalize_codigo_part,
)
from src.services.puesto_fisico_serial import is_puesto_fisico_activo


SOLICITUD_LOAD_OPTIONS = (
    selectinload(Solicitud.usuario).selectinload(User.empleado),
    selectinload(Solicitud.creador),
    selectinload(Solicitud.area),
    selectinload(Solicitud.proceso).selectinload(ProcesoOnboarding.empleado),
    selectinload(Solicitud.items).selectinload(SolicitudItem.item).selectinload(Item.area),
)


def get_area_solicitud(db: Session, user: User, solicitud_id: int) -> Solicitud:
    area = get_user_area(db, user)
    try:
        solicitud = db.scalar(
            select(Solicitud)
            .options(*SOLICITUD_LOAD_OPTIONS)
            .where(and_(Solicitud.id == solicitud_id, Solicitud.area_id == area.id))
        )
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al cargar la solicitud",
        ) from exc
    if solicitud is None:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada en tu área")
    return solicitud


def _get_area_by_id(db: Session, area_id: int) -> Area:
    area = db.get(Area, area_id)
    if area is None or not area.state:
        raise HTTPException(status_code=404, detail="Área no encontrada o inactiva")
    return area


def create_area_solicitud_service(
    db: Session,
    user: User,
    payload: SolicitudCreate,
) -> Solicitud:
    area = _get_area_by_id(db, payload.area_id)
    operator = db.scalar(
        select(User)
        .join(Role)
        .where(Role.name == "OPERADOR_AREA", User.area_id == area.id)
        .limit(1)
    )
    if operator is None:
        raise HTTPException(
            status_code=409,
            detail="No existe un operador de área para el área seleccionada",
        )

    responsable_id = area.id_responsable or user.id
    solicitud = Solicitud(
        codigo=generate_unique_solicitud_codigo(
            db, f"SOL-{normalize_codigo_part(area.name, max_len=22)}"
        ),
        onboarding_id=None,
        area_id=area.id,
        descripcion=payload.descripcion,
        estado=SolicitudEstadoEnum.PENDIENTE.value,
        fecha_limite=payload.fecha_limite,
        responsable_asignado=responsable_id,
        usuario_id=operator.id,
        creado_por=user.id,
        operator_id=operator.id,
    )
    db.add(solicitud)
    db.commit()
    db.refresh(solicitud)
    # Notify operator by email about the new solicitud (fire-and-forget)
    try:
        from src.services.email import schedule_email, send_new_solicitud

        operador_name = getattr(operator, 'full_name', None) if operator is not None else None
        fecha_lim = solicitud.fecha_limite.isoformat() if solicitud.fecha_limite else None
        if operator is not None and operator.email:
            schedule_email(
                send_new_solicitud(
                    operator.email,
                    operador_name,
                    solicitud.codigo,
                    solicitud.descripcion,
                    area.name if area is not None else None,
                    fecha_lim,
                )
            )
    except Exception:
        # Do not fail the request if email sending setup is incorrect
        pass
    return solicitud


def list_solicitudes_area_service(
    db: Session,
    user: User,
    estado: str | None = None,
    search: str | None = None,
) -> Page[Solicitud]:
    try:
        area = get_user_area(db, user)
        stmt = (
            select(Solicitud)
            .options(*SOLICITUD_LOAD_OPTIONS)
            .where(Solicitud.area_id == area.id)
            .order_by(Solicitud.fecha_creacion.desc())
        )

        if estado:
            stmt = stmt.where(Solicitud.estado == estado.lower())

        if search:
            search_term = f"%{search.strip()}%"
            stmt = stmt.where(
                (Solicitud.codigo.ilike(search_term))
                | (Solicitud.descripcion.ilike(search_term))
            )

        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar solicitudes",
        ) from exc


def list_solicitudes_proceso_service(
    db: Session,
    proceso_id: int,
    estado: str | None = None,
) -> Page[Solicitud]:
    try:
        stmt = (
            select(Solicitud)
            .options(*SOLICITUD_LOAD_OPTIONS)
            .where(Solicitud.onboarding_id == proceso_id)
            .order_by(Solicitud.fecha_limite.asc(), Solicitud.id.asc())
        )
        if estado:
            stmt = stmt.where(Solicitud.estado == estado.lower())
        return paginate(db, stmt)
    except OperationalError as exc:
        raise HTTPException(
            status_code=503,
            detail="No se pudo conectar a la base de datos al listar solicitudes del proceso",
        ) from exc


def get_solicitud_area_service(
    db: Session,
    user: User,
    solicitud_id: int,
) -> Solicitud:
    return get_area_solicitud(db, user, solicitud_id)


def list_historial_solicitud_service(
    db: Session,
    user: User,
    solicitud_id: int,
) -> list[HistoriaSolicitud]:
    get_area_solicitud(db, user, solicitud_id)
    stmt = (
        select(HistoriaSolicitud)
        .where(HistoriaSolicitud.solicitud_id == solicitud_id)
        .order_by(HistoriaSolicitud.fecha_cambio.desc())
    )
    return list(db.scalars(stmt).all())


def list_solicitud_items_area_service(
    db: Session,
    user: User,
    solicitud_id: int,
) -> list[SolicitudItem]:
    solicitud = get_area_solicitud(db, user, solicitud_id)
    stmt = (
        select(SolicitudItem)
        .options(selectinload(SolicitudItem.item).selectinload(Item.area))
        .where(SolicitudItem.solicitud_id == solicitud.id)
        .order_by(SolicitudItem.id.asc())
    )
    return list(db.scalars(stmt).all())


def get_active_area_solicitud_for_employee(
    db: Session,
    user: User,
    empleado_id: int,
) -> Solicitud:
    if empleado_id not in get_user_area_employee_ids(db, user):
        raise HTTPException(status_code=403, detail="El empleado no pertenece a tu área")

    empleado = db.get(Empleado, empleado_id)
    if empleado is None:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")

    area = get_user_area(db, user)
    proceso = db.scalar(
        select(ProcesoOnboarding)
        .where(
            ProcesoOnboarding.empleado_id == empleado.id,
            ProcesoOnboarding.estado != EstadoProcesoOnboarding.CERRADO,
        )
        .order_by(ProcesoOnboarding.fecha_creacion.desc())
    )
    if proceso is None:
        raise HTTPException(status_code=404, detail="El empleado no tiene onboarding activo")

    solicitud = db.scalar(
        select(Solicitud).where(
            and_(
                Solicitud.onboarding_id == proceso.id,
                Solicitud.area_id == area.id,
            )
        )
    )
    if solicitud is None:
        raise HTTPException(
            status_code=404,
            detail="No existe una solicitud de onboarding para tu área",
        )
    return solicitud


def get_requested_item_quantities(db: Session, solicitud_id: int) -> dict[int, int]:
    rows = db.execute(
        select(SolicitudItem.item_id, func.sum(SolicitudItem.cantidad_solicitada))
        .where(SolicitudItem.solicitud_id == solicitud_id)
        .group_by(SolicitudItem.item_id)
    ).all()
    return {item_id: cantidad for item_id, cantidad in rows}


def count_delivered_activos_by_item(db: Session, solicitud_id: int) -> dict[int, int]:
    rows = db.execute(
        select(Activo.item_id, func.count(ActivoSolicitud.id))
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .where(ActivoSolicitud.solicitud_id == solicitud_id)
        .group_by(Activo.item_id)
    ).all()
    return {item_id: count for item_id, count in rows}


def update_solicitud_items_from_deliveries(
    db: Session,
    solicitud_id: int,
    delivered_by_item_id: dict[int, int],
    user: User,
    observacion: str | None = None,
) -> None:
    rows = list(
        db.scalars(
            select(SolicitudItem).where(SolicitudItem.solicitud_id == solicitud_id)
        ).all()
    )
    for row in rows:
        delivered = delivered_by_item_id.get(row.item_id, 0)
        if delivered >= row.cantidad_solicitada:
            row.estado = SolicitudEstadoEnum.ENTREGADO.value
            row.fecha_entrega = date.today()
        elif delivered > 0:
            row.estado = SolicitudEstadoEnum.EN_PROCESO.value
            row.fecha_entrega = None
        else:
            row.estado = SolicitudEstadoEnum.PENDIENTE.value
            row.fecha_entrega = None
    # Flush so that subsequent aggregate queries see updated SolicitudItem state
    db.flush()
    _sync_solicitud_estado_from_items(db, solicitud_id, user, observacion)


def add_solicitud_item_area_service(
    db: Session,
    user: User,
    solicitud_id: int,
    payload: SolicitudItemCreate,
) -> SolicitudItem:
    solicitud = get_area_solicitud(db, user, solicitud_id)
    _validate_item_for_area(db, payload.item_id, solicitud.area_id)
    _ensure_solicitud_item_not_duplicated(db, solicitud.id, payload.item_id)

    row = SolicitudItem(
        solicitud_id=solicitud.id,
        item_id=payload.item_id,
        cantidad_solicitada=payload.cantidad_solicitada,
        estado=SolicitudEstadoEnum.PENDIENTE.value,
        fecha_limite=payload.fecha_limite,
        requiere_validacion_jefe=payload.requiere_validacion_jefe,
        observaciones=payload.observaciones,
    )
    db.add(row)
    db.commit()
    return get_solicitud_item_area_service(db, user, row.id)


def update_solicitud_item_area_service(
    db: Session,
    user: User,
    solicitud_item_id: int,
    payload: SolicitudItemUpdate,
) -> SolicitudItem:
    row = get_solicitud_item_area_service(db, user, solicitud_item_id)
    delivered = count_delivered_activos_by_item(db, row.solicitud_id).get(row.item_id, 0)

    if payload.cantidad_solicitada is not None:
        if payload.cantidad_solicitada < delivered:
            raise HTTPException(
                status_code=409,
                detail="La cantidad solicitada no puede ser menor a los activos ya entregados",
            )
        row.cantidad_solicitada = payload.cantidad_solicitada

    if payload.fecha_limite is not None:
        row.fecha_limite = payload.fecha_limite
    if payload.requiere_validacion_jefe is not None:
        row.requiere_validacion_jefe = payload.requiere_validacion_jefe
    if payload.observaciones is not None:
        row.observaciones = payload.observaciones

    delivered_by_item = count_delivered_activos_by_item(db, row.solicitud_id)
    update_solicitud_items_from_deliveries(
        db,
        row.solicitud_id,
        delivered_by_item,
        user,
        observacion="Actualización de item solicitado",
    )
    db.commit()
    return get_solicitud_item_area_service(db, user, solicitud_item_id)


def delete_solicitud_item_area_service(
    db: Session,
    user: User,
    solicitud_item_id: int,
) -> None:
    row = get_solicitud_item_area_service(db, user, solicitud_item_id)
    delivered = count_delivered_activos_by_item(db, row.solicitud_id).get(row.item_id, 0)
    if delivered:
        raise HTTPException(
            status_code=409,
            detail="No se puede eliminar un item que ya tiene activos entregados",
        )
    solicitud_id = row.solicitud_id
    db.delete(row)
    _sync_solicitud_estado_from_items(db, solicitud_id, user, "Eliminación de item solicitado")
    db.commit()


def get_solicitud_item_area_service(
    db: Session,
    user: User,
    solicitud_item_id: int,
) -> SolicitudItem:
    area = get_user_area(db, user)
    row = db.scalar(
        select(SolicitudItem)
        .options(
            selectinload(SolicitudItem.solicitud),
            selectinload(SolicitudItem.item).selectinload(Item.area),
        )
        .join(Solicitud, SolicitudItem.solicitud_id == Solicitud.id)
        .where(SolicitudItem.id == solicitud_item_id, Solicitud.area_id == area.id)
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Item de solicitud no encontrado en tu área")
    return row


def update_solicitud_item_estado_service(
    db: Session,
    user: User,
    solicitud_item_id: int,
    *,
    estado: SolicitudEstadoEnum,
    observaciones: str | None = None,
) -> SolicitudItem:
    row = get_solicitud_item_area_service(db, user, solicitud_item_id)
    estado_anterior = row.estado
    estado_nuevo = estado.value
    if estado_anterior == estado_nuevo:
        return row

    row.estado = estado.value
    row.observaciones = observaciones
    if estado == SolicitudEstadoEnum.ENTREGADO:
        row.fecha_entrega = date.today()
    db.add(
        HistoriaSolicitud(
            solicitud_id=row.solicitud_id,
            estado_anterior=estado_anterior,
            estado_nuevo=estado_nuevo,
            fecha_cambio=datetime.utcnow(),
            usuario_id=user.id,
            observacion=observaciones,
        )
    )
    _sync_solicitud_estado_from_items(db, row.solicitud_id, user, observaciones)
    db.commit()
    return get_solicitud_item_area_service(db, user, solicitud_item_id)


def _parse_activo_entrega_payload(activo_payload) -> tuple[int, str | None, bool]:
    if isinstance(activo_payload, dict):
        return (
            activo_payload["solicitud_item_id"],
            activo_payload.get("serial"),
            activo_payload.get("entregar", True),
        )
    return (
        activo_payload.solicitud_item_id,
        activo_payload.serial,
        activo_payload.entregar,
    )


def _pending_activo_solicitudes_by_item_id(
    db: Session, solicitud_id: int
) -> dict[int, list[ActivoSolicitud]]:
    rows = db.scalars(
        select(ActivoSolicitud)
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .options(selectinload(ActivoSolicitud.activo))
        .where(
            ActivoSolicitud.solicitud_id == solicitud_id,
            ActivoSolicitud.estado != "entregado",
        )
        .order_by(ActivoSolicitud.id)
    ).all()
    pending: dict[int, list[ActivoSolicitud]] = {}
    for row in rows:
        if row.activo is None:
            continue
        pending.setdefault(row.activo.item_id, []).append(row)
    return pending


def _ensure_serial_unique(
    db: Session, serial: str, *, exclude_activo_id: int | None = None
) -> None:
    stmt = select(Activo.id).where(Activo.serial == serial)
    if exclude_activo_id is not None:
        stmt = stmt.where(Activo.id != exclude_activo_id)
    if db.scalar(stmt) is not None:
        raise HTTPException(
            status_code=409,
            detail=f"El serial {serial} ya está registrado para otro activo",
        )


def _apply_entregas_from_payload(
    db: Session,
    solicitud: Solicitud,
    activos: list,
    user: User,
) -> None:
    pending_by_item = _pending_activo_solicitudes_by_item_id(db, solicitud.id)

    for activo_payload in activos:
        solicitud_item_id, serial, entregar = _parse_activo_entrega_payload(activo_payload)
        if not entregar:
            continue

        solicitud_item = db.get(SolicitudItem, solicitud_item_id)
        if solicitud_item is None or solicitud_item.solicitud_id != solicitud.id:
            raise HTTPException(
                status_code=404,
                detail=f"Item de solicitud {solicitud_item_id} no encontrado en esta solicitud",
            )

        item = db.get(Item, solicitud_item.item_id)
        if item is not None and item.tipo_item == "puesto":
            raise HTTPException(
                status_code=409,
                detail="Los puestos físicos se asignan únicamente desde RRHH → Puestos físicos",
            )
        serial_clean = (serial or "").strip() or None
        if item is not None and item.requiere_serial and not serial_clean:
            raise HTTPException(
                status_code=400,
                detail=f"El ítem «{item.nombre}» requiere serial para marcarlo como entregado",
            )

        pending = pending_by_item.setdefault(solicitud_item.item_id, [])
        if pending:
            as_record = pending.pop(0)
            activo = as_record.activo
            if activo is None:
                raise HTTPException(status_code=500, detail="Activo vinculado no encontrado")
            if serial_clean:
                _ensure_serial_unique(db, serial_clean, exclude_activo_id=activo.id)
                activo.serial = serial_clean
            activo.estado = "asignado"
            as_record.estado = "entregado"
            as_record.fecha_entrega = date.today()
            continue

        if serial_clean:
            _ensure_serial_unique(db, serial_clean)
        new_activo = Activo(
            item_id=solicitud_item.item_id,
            serial=serial_clean,
            estado="asignado",
        )
        db.add(new_activo)
        db.flush()
        db.add(
            ActivoSolicitud(
                solicitud_id=solicitud.id,
                activo_id=new_activo.id,
                estado="entregado",
                fecha_entrega=date.today(),
            )
        )

    db.flush()
    delivered_by_item = count_delivered_activos_by_item(db, solicitud.id)
    update_solicitud_items_from_deliveries(
        db,
        solicitud.id,
        delivered_by_item,
        user,
        observacion="Entrega de activos",
    )


def _create_activos_for_solicitud_items(db: Session, solicitud: Solicitud) -> None:
    """Create Activo records for all items in a solicitud with NULL serial when transitioning to en_proceso."""
    for solicitud_item in solicitud.items:
        item = db.get(Item, solicitud_item.item_id)
        if item is not None and item.tipo_item == "puesto":
            continue
        # Create one activo per quantity requested
        for _ in range(solicitud_item.cantidad_solicitada):
            new_activo = Activo(item_id=solicitud_item.item_id, serial=None, estado="en_proceso")
            db.add(new_activo)
            db.flush()
            # Create ActivoSolicitud link with en_proceso state
            db.add(
                ActivoSolicitud(
                    solicitud_id=solicitud.id,
                    activo_id=new_activo.id,
                    estado="en_proceso",
                )
            )


def _update_activo_solicitud_estado(db: Session, solicitud_id: int, new_estado: str) -> None:
    """Update estado in ActivoSolicitud records when solicitud estado changes."""
    activo_solicitudes = db.scalars(
        select(ActivoSolicitud).where(ActivoSolicitud.solicitud_id == solicitud_id)
    ).all()
    
    for as_record in activo_solicitudes:
        if as_record.activo is not None and is_puesto_fisico_activo(as_record.activo):
            continue
        # Map solicitud estado to activo_solicitud estado
        if new_estado == SolicitudEstadoEnum.ENTREGADO.value:
            as_record.estado = "entregado"
            as_record.fecha_entrega = date.today()
        elif new_estado == SolicitudEstadoEnum.EN_PROCESO.value:
            as_record.estado = "en_proceso"
        elif new_estado == SolicitudEstadoEnum.COMPLETADA.value:
            as_record.estado = "completada"
        elif new_estado == SolicitudEstadoEnum.RECHAZADA.value:
            as_record.estado = "rechazada"
            # If a solicitud is rejected, mark the linked activo as available again
            if as_record.activo is not None:
                as_record.activo.estado = "disponible"
        # Ensure the linked activo state is consistent for other transitions
        if new_estado == SolicitudEstadoEnum.ENTREGADO.value and as_record.activo is not None:
            as_record.activo.estado = "asignado"
        if new_estado == SolicitudEstadoEnum.EN_PROCESO.value and as_record.activo is not None:
            as_record.activo.estado = "en_proceso"
        if new_estado == SolicitudEstadoEnum.COMPLETADA.value and as_record.activo is not None:
            as_record.activo.estado = "completada"

    # Flush changes so views/aggregations see updated activo/activo_solicitud rows
    db.flush()
        # PENDIENTE stays as is


def update_solicitud_estado_service(
    db: Session,
    user: User,
    solicitud_id: int,
    *,
    estado: SolicitudEstadoEnum,
    observacion: str | None = None,
    usuario_id: int | None = None,
    activos: list[dict] | None = None,
) -> Solicitud:
    solicitud = get_area_solicitud(db, user, solicitud_id)
    estado_anterior = solicitud.estado
    estado_nuevo = estado.value
    if estado_anterior == estado_nuevo and usuario_id is None:
        return solicitud

    now = datetime.utcnow()
    solicitud.estado = estado_nuevo
    solicitud.fecha_actualizacion = now
    if estado_nuevo == SolicitudEstadoEnum.ENTREGADO.value:
        solicitud.fecha_entrega = date.today()

    if usuario_id is not None:
        usuario = db.get(User, usuario_id)
        if usuario is None:
            raise HTTPException(status_code=404, detail="Usuario asignado no encontrado")
        solicitud.usuario_id = usuario_id

    # If transitioning to en_proceso, create Activo records for all items (first time only)
    if estado_nuevo == SolicitudEstadoEnum.EN_PROCESO.value and estado_anterior != SolicitudEstadoEnum.EN_PROCESO.value:
        # Check if activos already exist for this solicitud
        existing_activos_count = db.scalar(
            select(func.count(ActivoSolicitud.id)).where(ActivoSolicitud.solicitud_id == solicitud.id)
        )
        if existing_activos_count == 0:
            _create_activos_for_solicitud_items(db, solicitud)

    # If entrega and activos payload provided, create Activo and ActivoSolicitud records
    if estado_nuevo == SolicitudEstadoEnum.ENTREGADO.value:
        if activos:
            _apply_entregas_from_payload(db, solicitud, activos, user)
        else:
            # No activos payload provided; create activos with NULL serials and mark them as entregado
            existing_activos_count = db.scalar(
                select(func.count(ActivoSolicitud.id)).where(ActivoSolicitud.solicitud_id == solicitud.id)
            )
            if existing_activos_count == 0:
                # create activos per solicitud items and mark as entregado
                for solicitud_item in solicitud.items:
                    for _ in range(solicitud_item.cantidad_solicitada):
                        new_activo = Activo(item_id=solicitud_item.item_id, serial=None, estado="asignado")
                        db.add(new_activo)
                        db.flush()
                        db.add(
                            ActivoSolicitud(
                                solicitud_id=solicitud.id,
                                activo_id=new_activo.id,
                                estado="entregado",
                                fecha_entrega=date.today(),
                            )
                        )
                delivered_by_item = count_delivered_activos_by_item(db, solicitud.id)
                update_solicitud_items_from_deliveries(db, solicitud.id, delivered_by_item, user, observacion="Entrega de activos (sin serials)")
            else:
                # There are existing ActivoSolicitud records (e.g., created when moved to en_proceso).
                # Mark them as entregado and update linked Activo.estado to 'asignado'.
                activo_solicitudes = db.scalars(
                    select(ActivoSolicitud).where(ActivoSolicitud.solicitud_id == solicitud.id)
                ).all()
                for as_rec in activo_solicitudes:
                    as_rec.estado = "entregado"
                    as_rec.fecha_entrega = date.today()
                    # update related activo state
                    if as_rec.activo is not None:
                        as_rec.activo.estado = "asignado"
                # Ensure DB sees the changes for subsequent aggregated queries
                db.flush()

                delivered_by_item = count_delivered_activos_by_item(db, solicitud.id)
                update_solicitud_items_from_deliveries(db, solicitud.id, delivered_by_item, user, observacion="Entrega de activos (actualización)")
    else:
        # Update ActivoSolicitud estado when solicitud estado changes (for estados other than ENTREGADO)
        _update_activo_solicitud_estado(db, solicitud.id, estado_nuevo)

    db.add(
        HistoriaSolicitud(
            solicitud_id=solicitud.id,
            estado_anterior=estado_anterior,
            estado_nuevo=estado_nuevo,
            fecha_cambio=now,
            usuario_id=user.id,
            observacion=observacion,
        )
    )
    _close_onboarding_if_all_solicitudes_delivered(db, solicitud.onboarding_id)
    db.commit()
    return get_area_solicitud(db, user, solicitud_id)


def create_solicitudes_for_onboarding_service(
    db: Session,
    proceso: ProcesoOnboarding,
    created_by: User,
    *,
    plantilla: PlantillaOnboarding,
) -> list[Solicitud]:
    plantilla_items = sorted(
        plantilla.items,
        key=lambda row: row.item.area_id,
    )
    if not plantilla_items:
        raise HTTPException(status_code=409, detail="La plantilla no tiene items configurados")

    solicitudes: list[Solicitud] = []
    for area_id, rows_iter in groupby(plantilla_items, key=lambda row: row.item.area_id):
        rows = list(rows_iter)
        area = rows[0].item.area
        responsable_id = area.id_responsable or created_by.id
        fecha_limite = max(proceso.fecha_ingreso + timedelta(days=row.sla_dias) for row in rows)
        empleado = proceso.empleado
        if empleado is None:
            raise HTTPException(
                status_code=500,
                detail="El proceso de onboarding no tiene empleado asociado",
            )
        codigo_prefix = build_onboarding_solicitud_codigo(area.name, empleado.nombre)
        solicitud = Solicitud(
            codigo=generate_unique_solicitud_codigo(db, codigo_prefix),
            onboarding_id=proceso.id,
            area_id=area.id,
            descripcion=f"Solicitud de onboarding para el área {area.name}",
            estado=SolicitudEstadoEnum.PENDIENTE.value,
            fecha_limite=fecha_limite,
            responsable_asignado=responsable_id,
            usuario_id=responsable_id,
            creado_por=created_by.id,
        )
        # Assign operator by area
        operator = db.scalar(
            select(User)
            .join(Role)
            .where(Role.name == "OPERADOR_AREA", User.area_id == area.id)
            .limit(1)
        )
        if operator is not None:
            solicitud.operator_id = operator.id
        db.add(solicitud)
        db.flush()
        for plantilla_item in rows:
            db.add(
                SolicitudItem(
                    solicitud_id=solicitud.id,
                    item_id=plantilla_item.item_id,
                    cantidad_solicitada=plantilla_item.cantidad_solicitada,
                    estado=SolicitudEstadoEnum.PENDIENTE.value,
                    fecha_limite=proceso.fecha_ingreso + timedelta(days=plantilla_item.sla_dias),
                    requiere_validacion_jefe=plantilla_item.requiere_validacion_jefe,
                )
            )
        solicitudes.append(solicitud)
    return solicitudes


def _validate_item_for_area(db: Session, item_id: int, area_id: int | None) -> None:
    item = db.get(Item, item_id)
    if item is None or not item.activo:
        raise HTTPException(status_code=404, detail="Item no encontrado o inactivo")
    if area_id is not None and item.area_id != area_id:
        raise HTTPException(status_code=403, detail="El item no pertenece al área de la solicitud")


def _ensure_solicitud_item_not_duplicated(db: Session, solicitud_id: int, item_id: int) -> None:
    exists = db.scalar(
        select(SolicitudItem.id).where(
            SolicitudItem.solicitud_id == solicitud_id,
            SolicitudItem.item_id == item_id,
        )
    )
    if exists is not None:
        raise HTTPException(status_code=409, detail="El item ya existe en la solicitud")


def _close_onboarding_if_all_solicitudes_delivered(
    db: Session,
    onboarding_id: int | None,
) -> None:
    if onboarding_id is None:
        return

    estados = list(
        db.scalars(
            select(Solicitud.estado).where(Solicitud.onboarding_id == onboarding_id)
        ).all()
    )
    if not estados or any(estado != SolicitudEstadoEnum.ENTREGADO.value for estado in estados):
        return

    proceso = db.get(ProcesoOnboarding, onboarding_id)
    if proceso is None or proceso.estado == EstadoProcesoOnboarding.CERRADO:
        return
    proceso.estado = EstadoProcesoOnboarding.CERRADO
    proceso.fecha_cierre = datetime.utcnow()


def _sync_solicitud_estado_from_items(
    db: Session,
    solicitud_id: int,
    user: User,
    observacion: str | None,
) -> None:
    solicitud = db.get(Solicitud, solicitud_id)
    if solicitud is None:
        return
    estados = list(
        db.scalars(select(SolicitudItem.estado).where(SolicitudItem.solicitud_id == solicitud_id)).all()
    )
    if not estados:
        return
    if all(estado == SolicitudEstadoEnum.ENTREGADO.value for estado in estados):
        nuevo_estado = SolicitudEstadoEnum.ENTREGADO.value
    elif any(estado == SolicitudEstadoEnum.EN_PROCESO.value for estado in estados):
        nuevo_estado = SolicitudEstadoEnum.EN_PROCESO.value
    else:
        nuevo_estado = SolicitudEstadoEnum.PENDIENTE.value

    if solicitud.estado == nuevo_estado:
        return

    estado_anterior = solicitud.estado
    now = datetime.utcnow()
    solicitud.estado = nuevo_estado
    solicitud.fecha_actualizacion = now
    if nuevo_estado == SolicitudEstadoEnum.ENTREGADO.value:
        solicitud.fecha_entrega = date.today()
    db.add(
        HistoriaSolicitud(
            solicitud_id=solicitud.id,
            estado_anterior=estado_anterior,
            estado_nuevo=nuevo_estado,
            fecha_cambio=now,
            usuario_id=user.id,
            observacion=observacion,
        )
    )
    _close_onboarding_if_all_solicitudes_delivered(db, solicitud.onboarding_id)
