from datetime import date

from fastapi import HTTPException
from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session, selectinload

from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud
from src.models.area import Area
from src.models.empleado import Empleado
from src.models.item import Item
from src.models.proceso_onboarding import EstadoProcesoOnboarding, ProcesoOnboarding
from src.models.role import Role
from src.models.solicitud import Solicitud
from src.models.solicitud_item import SolicitudItem
from src.schemas.solicitud import SolicitudEstadoEnum
from src.models.user import User
from src.schemas.puesto_fisico import (
    AsignarPuestoFisicoResponse,
    ColaboradorPuestoRead,
    PlanoPisoRead,
    PuestoCeldaRead,
    PuestoSeccionRead,
)
from src.services.puesto_fisico_serial import (
    LEGACY_SERIAL_PATTERN,
    build_puesto_serial,
    is_puesto_fisico_activo,
    parse_puesto_serial,
)
from src.services.solicitud_codigo import (
    build_onboarding_solicitud_codigo,
    generate_unique_solicitud_codigo,
)
from src.services.solicitud_service import (
    count_delivered_activos_by_item,
    get_requested_item_quantities,
    update_solicitud_items_from_deliveries,
)

PISO_COUNT = 3
SEDE_COUNT = 3
SECCIONES_POR_PISO = 4
PUESTOS_POR_SECCION = 2
PUESTO_ITEM_NAME = "Puesto físico"
PUESTO_TIPO_ITEM = "puesto"
ACTIVE_ASIGNACION_ESTADOS = ("entregado", "en_proceso", "completada", "pendiente")
PUESTO_OCUPADO_LINK_ESTADO = "entregado"


def is_servicios_generales_area_name(name: str) -> bool:
    normalized = name.strip().lower()
    return "servicios" in normalized and "general" in normalized


def find_servicios_generales_area(db: Session) -> Area:
    area = db.scalar(
        select(Area).where(
            Area.state.is_(True),
            or_(
                Area.name.ilike("%servicios%general%"),
                Area.name.ilike("%servicios generales%"),
            ),
        )
    )
    if area is not None:
        return area

    area_id = db.scalar(
        select(Item.area_id)
        .where(Item.tipo_item == PUESTO_TIPO_ITEM, Item.activo.is_(True))
        .limit(1)
    )
    if area_id is not None:
        fallback = db.get(Area, area_id)
        if fallback is not None and fallback.state:
            return fallback

    raise HTTPException(
        status_code=404,
        detail="No se encontró el área de Servicios Generales en el catálogo",
    )


def sede_label(sede: int) -> str:
    return f"Sede {sede}"


def _normalize_legacy_puesto_serials(db: Session, item_id: int) -> None:
    activos = list(
        db.scalars(
            select(Activo).where(Activo.item_id == item_id, Activo.serial.is_not(None))
        ).all()
    )
    for activo in activos:
        if not activo.serial or activo.serial.upper().startswith("SED"):
            continue
        legacy = LEGACY_SERIAL_PATTERN.match(activo.serial.strip())
        if legacy is None:
            continue
        activo.serial = build_puesto_serial(
            1,
            int(legacy.group(1)),
            int(legacy.group(2)),
            int(legacy.group(3)),
        )
    db.flush()


def ensure_puesto_catalog(db: Session, area: Area) -> Item:
    item = db.scalar(
        select(Item).where(
            Item.area_id == area.id,
            Item.tipo_item == PUESTO_TIPO_ITEM,
            Item.activo.is_(True),
        )
    )
    if item is None:
        item = Item(
            nombre=PUESTO_ITEM_NAME,
            descripcion="Espacio físico de trabajo en edificio corporativo",
            tipo_item=PUESTO_TIPO_ITEM,
            area_id=area.id,
            activo=True,
        )
        db.add(item)
        db.flush()

    _normalize_legacy_puesto_serials(db, item.id)

    existing_serials = {
        row
        for row in db.scalars(
            select(Activo.serial).where(
                Activo.item_id == item.id,
                Activo.serial.is_not(None),
            )
        ).all()
        if row
    }

    for sede in range(1, SEDE_COUNT + 1):
        for piso in range(1, PISO_COUNT + 1):
            for seccion in range(1, SECCIONES_POR_PISO + 1):
                for numero in range(1, PUESTOS_POR_SECCION + 1):
                    serial = build_puesto_serial(sede, piso, seccion, numero)
                    if serial in existing_serials:
                        continue
                    db.add(
                        Activo(
                            item_id=item.id,
                            serial=serial,
                            estado="disponible",
                        )
                    )
    db.flush()
    return item


def _puesto_item_ids_for_area(db: Session, area_id: int) -> set[int]:
    rows = db.scalars(
        select(Item.id).where(
            Item.area_id == area_id,
            Item.tipo_item == PUESTO_TIPO_ITEM,
            Item.activo.is_(True),
        )
    ).all()
    return set(rows)


def _find_sg_solicitud(proceso: ProcesoOnboarding, area_sg_id: int) -> Solicitud | None:
    for solicitud in proceso.solicitudes:
        if solicitud.area_id == area_sg_id:
            return solicitud
    return None


def _find_puesto_asignacion(
    db: Session,
    solicitud_id: int,
    puesto_item_ids: set[int],
) -> ActivoSolicitud | None:
    if not puesto_item_ids:
        return None
    return db.scalar(
        select(ActivoSolicitud)
        .options(selectinload(ActivoSolicitud.activo))
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .where(
            ActivoSolicitud.solicitud_id == solicitud_id,
            Activo.item_id.in_(puesto_item_ids),
            ActivoSolicitud.estado == PUESTO_OCUPADO_LINK_ESTADO,
            Activo.serial.is_not(None),
        )
        .order_by(ActivoSolicitud.id.desc())
    )


def _ensure_puesto_solicitud_item(
    db: Session,
    solicitud: Solicitud,
    catalog_item: Item,
    *,
    fecha_limite,
) -> None:
    existing = db.scalar(
        select(SolicitudItem)
        .join(Item, Item.id == SolicitudItem.item_id)
        .where(
            SolicitudItem.solicitud_id == solicitud.id,
            Item.tipo_item == PUESTO_TIPO_ITEM,
            Item.area_id == catalog_item.area_id,
        )
    )
    if existing is not None:
        if existing.cantidad_solicitada < 1:
            existing.cantidad_solicitada = 1
            db.flush()
        return

    db.add(
        SolicitudItem(
            solicitud_id=solicitud.id,
            item_id=catalog_item.id,
            cantidad_solicitada=1,
            estado=SolicitudEstadoEnum.PENDIENTE.value,
            fecha_limite=fecha_limite,
            requiere_validacion_jefe=False,
        )
    )
    db.flush()


def _ensure_sg_solicitud(
    db: Session,
    proceso: ProcesoOnboarding,
    area: Area,
    user: User,
    catalog_item: Item,
) -> Solicitud:
    solicitud = db.scalar(
        select(Solicitud)
        .options(selectinload(Solicitud.items))
        .where(
            Solicitud.onboarding_id == proceso.id,
            Solicitud.area_id == area.id,
        )
    )
    if solicitud is not None:
        return solicitud

    empleado = proceso.empleado
    if empleado is None:
        raise HTTPException(status_code=404, detail="El proceso no tiene empleado asociado")

    codigo_prefix = build_onboarding_solicitud_codigo(area.name, empleado.nombre)
    responsable_id = area.id_responsable or user.id
    operator = db.scalar(
        select(User)
        .join(Role)
        .where(Role.name == "OPERADOR_AREA", User.area_id == area.id)
        .limit(1)
    )

    solicitud = Solicitud(
        codigo=generate_unique_solicitud_codigo(db, codigo_prefix),
        onboarding_id=proceso.id,
        area_id=area.id,
        descripcion=f"Solicitud de puesto físico - {area.name}",
        estado=SolicitudEstadoEnum.PENDIENTE.value,
        fecha_limite=proceso.fecha_ingreso,
        responsable_asignado=responsable_id,
        usuario_id=responsable_id,
        creado_por=user.id,
        operator_id=operator.id if operator else None,
    )
    db.add(solicitud)
    db.flush()

    _ensure_puesto_solicitud_item(
        db,
        solicitud,
        catalog_item,
        fecha_limite=proceso.fecha_ingreso,
    )
    return solicitud


def _get_active_proceso(db: Session, empleado_id: int) -> ProcesoOnboarding:
    proceso = db.scalar(
        select(ProcesoOnboarding)
        .options(
            selectinload(ProcesoOnboarding.empleado),
            selectinload(ProcesoOnboarding.solicitudes).selectinload(Solicitud.items),
        )
        .where(
            ProcesoOnboarding.empleado_id == empleado_id,
            ProcesoOnboarding.estado != EstadoProcesoOnboarding.CERRADO,
        )
        .order_by(ProcesoOnboarding.fecha_creacion.desc())
    )
    if proceso is None:
        raise HTTPException(
            status_code=404,
            detail="El colaborador no tiene un proceso de onboarding activo",
        )
    return proceso


def _get_puesto_item(db: Session, area: Area) -> Item:
    item = ensure_puesto_catalog(db, area)
    return item


def get_sg_puesto_solicitud(
    db: Session,
    empleado_id: int,
    user: User,
    *,
    area: Area | None = None,
    puesto_item: Item | None = None,
) -> tuple[Solicitud, Item]:
    area = area or find_servicios_generales_area(db)
    puesto_item = puesto_item or _get_puesto_item(db, area)
    proceso = _get_active_proceso(db, empleado_id)

    solicitud = _ensure_sg_solicitud(db, proceso, area, user, puesto_item)
    _ensure_puesto_solicitud_item(
        db,
        solicitud,
        puesto_item,
        fecha_limite=solicitud.fecha_limite or proceso.fecha_ingreso,
    )
    return solicitud, puesto_item


def _occupancy_map(db: Session, activo_ids: list[int]) -> dict[int, tuple[int, str]]:
    """Mapa activo_id -> (empleado_id, nombre). Solo asignaciones explícitas entregadas."""
    if not activo_ids:
        return {}
    rows = db.execute(
        select(Activo.id, Empleado.id, Empleado.nombre)
        .join(ActivoSolicitud, ActivoSolicitud.activo_id == Activo.id)
        .join(Solicitud, Solicitud.id == ActivoSolicitud.solicitud_id)
        .join(ProcesoOnboarding, ProcesoOnboarding.id == Solicitud.onboarding_id)
        .join(Empleado, Empleado.id == ProcesoOnboarding.empleado_id)
        .where(
            Activo.id.in_(activo_ids),
            ActivoSolicitud.estado == PUESTO_OCUPADO_LINK_ESTADO,
            Activo.serial.is_not(None),
        )
        .order_by(ActivoSolicitud.id.desc())
    ).all()
    occupancy: dict[int, tuple[int, str]] = {}
    for activo_id, empleado_id, empleado_nombre in rows:
        if activo_id not in occupancy:
            occupancy[activo_id] = (empleado_id, empleado_nombre)
    return occupancy


def _sync_puesto_catalog_estados(
    db: Session,
    item_id: int,
    occupancy: dict[int, tuple[int, str]],
) -> None:
    activos = list(
        db.scalars(
            select(Activo).where(Activo.item_id == item_id, Activo.serial.is_not(None))
        ).all()
    )
    for activo in activos:
        if not is_puesto_fisico_activo(activo):
            continue
        expected = "asignado" if activo.id in occupancy else "disponible"
        if activo.estado != expected:
            activo.estado = expected
    db.flush()


def get_plano_piso_service(db: Session, sede: int, piso: int) -> PlanoPisoRead:
    if sede < 1 or sede > SEDE_COUNT:
        raise HTTPException(status_code=400, detail=f"La sede debe estar entre 1 y {SEDE_COUNT}")
    if piso < 1 or piso > PISO_COUNT:
        raise HTTPException(status_code=400, detail=f"El piso debe estar entre 1 y {PISO_COUNT}")

    area = find_servicios_generales_area(db)
    item = ensure_puesto_catalog(db, area)
    activos = list(
        db.scalars(
            select(Activo)
            .where(Activo.item_id == item.id, Activo.serial.is_not(None))
            .order_by(Activo.serial.asc())
        ).all()
    )

    occupancy = _occupancy_map(db, [activo.id for activo in activos])
    _sync_puesto_catalog_estados(db, item.id, occupancy)
    celdas_por_seccion: dict[int, list[PuestoCeldaRead]] = {
        seccion: [] for seccion in range(1, SECCIONES_POR_PISO + 1)
    }

    for activo in activos:
        parsed = parse_puesto_serial(activo.serial)
        if parsed is None:
            continue
        sede_num, piso_num, seccion_num, numero = parsed
        if sede_num != sede or piso_num != piso:
            continue
        ocupante = occupancy.get(activo.id)
        celdas_por_seccion[seccion_num].append(
            PuestoCeldaRead(
                activo_id=activo.id,
                serial=activo.serial or "",
                sede=sede_num,
                piso=piso_num,
                seccion=seccion_num,
                numero=numero,
                disponible=activo.id not in occupancy,
                ocupante_empleado_id=ocupante[0] if ocupante else None,
                ocupante_nombre=ocupante[1] if ocupante else None,
            )
        )

    secciones: list[PuestoSeccionRead] = []
    for seccion in range(1, SECCIONES_POR_PISO + 1):
        puestos = sorted(celdas_por_seccion[seccion], key=lambda celda: celda.numero)
        secciones.append(
            PuestoSeccionRead(
                seccion=seccion,
                label=f"Sección {seccion}",
                puestos=puestos,
            )
        )

    return PlanoPisoRead(
        sede=sede,
        sede_label=sede_label(sede),
        piso=piso,
        label=f"Piso {piso}",
        secciones=secciones,
        area_nombre=area.name,
    )


def list_colaboradores_puesto_service(db: Session) -> list[ColaboradorPuestoRead]:
    area = find_servicios_generales_area(db)
    catalog_item = ensure_puesto_catalog(db, area)
    puesto_item_ids = _puesto_item_ids_for_area(db, area.id) or {catalog_item.id}

    procesos = list(
        db.scalars(
            select(ProcesoOnboarding)
            .options(
                selectinload(ProcesoOnboarding.empleado),
                selectinload(ProcesoOnboarding.solicitudes).selectinload(Solicitud.items),
            )
            .where(ProcesoOnboarding.estado != EstadoProcesoOnboarding.CERRADO)
            .order_by(ProcesoOnboarding.fecha_creacion.desc())
        ).all()
    )

    colaboradores: list[ColaboradorPuestoRead] = []
    seen_empleados: set[int] = set()

    for proceso in procesos:
        if proceso.empleado is None or proceso.empleado.id in seen_empleados:
            continue
        seen_empleados.add(proceso.empleado.id)

        solicitud = _find_sg_solicitud(proceso, area.id)
        asignacion = None
        if solicitud is not None:
            asignacion = _find_puesto_asignacion(db, solicitud.id, puesto_item_ids)

        estado_proceso = (
            proceso.estado.value if hasattr(proceso.estado, "value") else str(proceso.estado)
        )

        colaboradores.append(
            ColaboradorPuestoRead(
                empleado_id=proceso.empleado.id,
                empleado_nombre=proceso.empleado.nombre,
                proceso_id=proceso.id,
                proceso_codigo=proceso.codigo_proceso,
                solicitud_id=solicitud.id if solicitud else None,
                proceso_estado=estado_proceso,
                puede_asignar=True,
                motivo_bloqueo=None,
                puesto_asignado_serial=asignacion.activo.serial if asignacion else None,
                puesto_asignado_activo_id=asignacion.activo_id if asignacion else None,
            )
        )

    return colaboradores


def _release_puesto_links_for_items(
    db: Session,
    *,
    solicitud_id: int | None = None,
    empleado_id: int | None = None,
    exclude_activo_id: int | None = None,
    puesto_item_ids: set[int],
) -> None:
    if not puesto_item_ids:
        return
    stmt = (
        select(ActivoSolicitud)
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .join(Solicitud, Solicitud.id == ActivoSolicitud.solicitud_id)
        .join(ProcesoOnboarding, ProcesoOnboarding.id == Solicitud.onboarding_id)
        .options(selectinload(ActivoSolicitud.activo))
        .where(
            Activo.item_id.in_(puesto_item_ids),
            ActivoSolicitud.estado == PUESTO_OCUPADO_LINK_ESTADO,
            Activo.serial.is_not(None),
        )
    )
    if solicitud_id is not None:
        stmt = stmt.where(ActivoSolicitud.solicitud_id == solicitud_id)
    if empleado_id is not None:
        stmt = stmt.where(ProcesoOnboarding.empleado_id == empleado_id)
    if exclude_activo_id is not None:
        stmt = stmt.where(Activo.id != exclude_activo_id)

    for link in db.scalars(stmt).all():
        link.estado = "devuelto"
        link.fecha_devolucion = date.today()
        if link.activo is not None and link.activo.serial:
            link.activo.estado = "disponible"
    db.flush()


def _release_puesto_links(
    db: Session,
    *,
    solicitud_id: int | None = None,
    empleado_id: int | None = None,
    exclude_activo_id: int | None = None,
    puesto_item_id: int,
) -> None:
    _release_puesto_links_for_items(
        db,
        solicitud_id=solicitud_id,
        empleado_id=empleado_id,
        exclude_activo_id=exclude_activo_id,
        puesto_item_ids={puesto_item_id},
    )


def _count_entregados_puesto(
    db: Session,
    solicitud_id: int,
    item_id: int | None = None,
    *,
    puesto_item_ids: set[int] | None = None,
) -> int:
    item_filter = puesto_item_ids or ({item_id} if item_id is not None else set())
    if not item_filter:
        return 0
    return (
        db.scalar(
            select(func.count(ActivoSolicitud.id))
            .join(Activo, Activo.id == ActivoSolicitud.activo_id)
            .where(
                ActivoSolicitud.solicitud_id == solicitud_id,
                Activo.item_id.in_(item_filter),
                ActivoSolicitud.estado == "entregado",
                Activo.serial.is_not(None),
            )
        )
        or 0
    )


def _total_requested_puesto(
    db: Session,
    solicitud_id: int,
    puesto_item_ids: set[int],
) -> int:
    requested_map = get_requested_item_quantities(db, solicitud_id)
    return sum(requested_map.get(item_id, 0) for item_id in puesto_item_ids)


def _find_active_puesto_link(
    db: Session,
    *,
    solicitud_id: int,
    empleado_id: int,
    activo_id: int,
    puesto_item_ids: set[int],
) -> ActivoSolicitud | None:
    return db.scalar(
        select(ActivoSolicitud)
        .join(Activo, Activo.id == ActivoSolicitud.activo_id)
        .join(Solicitud, Solicitud.id == ActivoSolicitud.solicitud_id)
        .join(ProcesoOnboarding, ProcesoOnboarding.id == Solicitud.onboarding_id)
        .where(
            ActivoSolicitud.solicitud_id == solicitud_id,
            ProcesoOnboarding.empleado_id == empleado_id,
            ActivoSolicitud.activo_id == activo_id,
            Activo.item_id.in_(puesto_item_ids),
            ActivoSolicitud.estado == PUESTO_OCUPADO_LINK_ESTADO,
        )
    )


def assign_puesto_fisico_service(
    db: Session,
    user: User,
    *,
    empleado_id: int,
    activo_id: int,
) -> AsignarPuestoFisicoResponse:
    area = find_servicios_generales_area(db)
    puesto_item = _get_puesto_item(db, area)
    solicitud, puesto_item = get_sg_puesto_solicitud(
        db, empleado_id, user, area=area, puesto_item=puesto_item
    )

    activo = db.scalar(
        select(Activo)
        .options(selectinload(Activo.item))
        .where(Activo.id == activo_id)
    )
    if activo is None:
        raise HTTPException(status_code=404, detail="Puesto no encontrado")
    puesto_item_ids = _puesto_item_ids_for_area(db, area.id) or {puesto_item.id}
    if activo.item_id not in puesto_item_ids:
        raise HTTPException(status_code=400, detail="El activo seleccionado no es un puesto físico")
    if parse_puesto_serial(activo.serial) is None:
        raise HTTPException(status_code=400, detail="El puesto no tiene un código de ubicación válido")

    existing_link = _find_active_puesto_link(
        db,
        solicitud_id=solicitud.id,
        empleado_id=empleado_id,
        activo_id=activo.id,
        puesto_item_ids=puesto_item_ids,
    )
    if existing_link is not None:
        db.commit()
        return AsignarPuestoFisicoResponse(
            solicitud_id=solicitud.id,
            empleado_id=empleado_id,
            activo_id=activo.id,
            serial=activo.serial or "",
        )

    occupancy = _occupancy_map(db, [activo.id])
    ocupante = occupancy.get(activo.id)
    if ocupante and ocupante[0] != empleado_id:
        raise HTTPException(
            status_code=409,
            detail=f"El puesto {activo.serial} ya está asignado a {ocupante[1]}",
        )

    requested = _total_requested_puesto(db, solicitud.id, puesto_item_ids)
    if requested < 1:
        raise HTTPException(status_code=409, detail="No hay puesto físico solicitado en la solicitud")

    _release_puesto_links_for_items(
        db,
        empleado_id=empleado_id,
        puesto_item_ids=puesto_item_ids,
        exclude_activo_id=activo.id,
    )
    _release_puesto_links_for_items(
        db,
        solicitud_id=solicitud.id,
        puesto_item_ids=puesto_item_ids,
        exclude_activo_id=activo.id,
    )

    entregados = _count_entregados_puesto(
        db,
        solicitud.id,
        puesto_item_ids=puesto_item_ids,
    )
    if ocupante is None and entregados >= requested:
        raise HTTPException(
            status_code=409,
            detail="Ya se completó la asignación de puesto para esta solicitud",
        )

    db.add(
        ActivoSolicitud(
            solicitud_id=solicitud.id,
            activo_id=activo.id,
            estado="entregado",
            fecha_entrega=date.today(),
        )
    )
    activo.estado = "asignado"

    delivered_by_item = count_delivered_activos_by_item(db, solicitud.id)
    delivered_by_item[activo.item_id] = delivered_by_item.get(activo.item_id, 0) + 1
    update_solicitud_items_from_deliveries(
        db,
        solicitud.id,
        delivered_by_item,
        user,
        observacion=f"Asignación de puesto físico {activo.serial}",
    )

    db.commit()

    return AsignarPuestoFisicoResponse(
        solicitud_id=solicitud.id,
        empleado_id=empleado_id,
        activo_id=activo.id,
        serial=activo.serial or "",
    )
