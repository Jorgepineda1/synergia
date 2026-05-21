from collections import Counter
from datetime import date, datetime

from fastapi import HTTPException
from fastapi_pagination import Page
from fastapi_pagination.ext.sqlalchemy import paginate
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from sqlalchemy.exc import OperationalError

from src.services.puesto_fisico_serial import is_puesto_fisico_activo
from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud
from src.models.item import Item
from src.models.proceso_onboarding import ProcesoOnboarding
from src.models.solicitud import Solicitud
from src.models.solicitud_item import SolicitudItem
from src.models.user import User
from src.schemas.activo import AsignarActivoRequest, AsignarActivoResponse, ActivoSolicitudUpdate
from src.services.area_scope_service import get_user_area
from src.services.solicitud_service import (
    count_delivered_activos_by_item,
    get_active_area_solicitud_for_employee,
    get_requested_item_quantities,
    update_solicitud_items_from_deliveries,
)


def list_activos_service(
    db: Session,
    user: User,
    estado: str | None = None,
) -> Page[ActivoSolicitud]:
    area = get_user_area(db, user)
    stmt = (
        select(ActivoSolicitud)
        .options(
            selectinload(ActivoSolicitud.activo).selectinload(Activo.item).selectinload(Item.area),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.usuario).selectinload(User.empleado),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.area),
            selectinload(ActivoSolicitud.solicitud)
            .selectinload(Solicitud.proceso)
            .selectinload(ProcesoOnboarding.empleado),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.items).selectinload(SolicitudItem.item).selectinload(Item.area),
        )
        .join(Activo, ActivoSolicitud.activo_id == Activo.id)
        .join(Item, Activo.item_id == Item.id)
        .where(Item.area_id == area.id)
        .order_by(ActivoSolicitud.fecha_entrega.desc().nullslast(), ActivoSolicitud.id.desc())
    )
    if estado:
        stmt = stmt.where(ActivoSolicitud.estado == estado.lower())
    return paginate(db, stmt)


def get_activo_service(
    db: Session,
    user: User,
    activo_id: int,
) -> Activo:
    area = get_user_area(db, user)
    activo = db.scalar(
        select(Activo)
        .join(Activo.item)
        .options(selectinload(Activo.item).selectinload(Item.area))
        .where(Activo.id == activo_id, Item.area_id == area.id)
    )
    if activo is None:
        raise HTTPException(status_code=404, detail="Activo no encontrado en tu área")
    return activo


def get_activo_solicitud_service(
    db: Session,
    user: User,
    activo_solicitud_id: int,
) -> ActivoSolicitud:
    area = get_user_area(db, user)
    activo_solicitud = db.scalar(
        select(ActivoSolicitud)
        .options(
            selectinload(ActivoSolicitud.activo).selectinload(Activo.item).selectinload(Item.area),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.usuario).selectinload(User.empleado),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.area),
            selectinload(ActivoSolicitud.solicitud)
            .selectinload(Solicitud.proceso)
            .selectinload(ProcesoOnboarding.empleado),
            selectinload(ActivoSolicitud.solicitud).selectinload(Solicitud.items).selectinload(SolicitudItem.item).selectinload(Item.area),
        )
        .join(Activo, ActivoSolicitud.activo_id == Activo.id)
        .join(Item, Activo.item_id == Item.id)
        .where(ActivoSolicitud.id == activo_solicitud_id, Item.area_id == area.id)
    )
    if activo_solicitud is None:
        raise HTTPException(status_code=404, detail="Activo solicitud no encontrada en tu área")
    return activo_solicitud


def assign_activos_service(
    db: Session,
    user: User,
    payload: AsignarActivoRequest,
) -> AsignarActivoResponse:
    unique_activo_ids = set(payload.activos_ids)
    if len(unique_activo_ids) != len(payload.activos_ids):
        raise HTTPException(status_code=400, detail="No se pueden repetir activos")

    activos = list(
        db.execute(
            select(Activo)
            .options(selectinload(Activo.item))
            .where(Activo.id.in_(unique_activo_ids))
        )
        .scalars()
        .all()
    )
    if len(activos) != len(unique_activo_ids):
        raise HTTPException(status_code=404, detail="Uno o más activos no fueron encontrados")

    puesto_fisicos = [activo for activo in activos if is_puesto_fisico_activo(activo)]
    if puesto_fisicos:
        serials = ", ".join(activo.serial or f"#{activo.id}" for activo in puesto_fisicos)
        raise HTTPException(
            status_code=409,
            detail=(
                f"Los puestos físicos ({serials}) solo se asignan desde "
                "RRHH → Puestos físicos en el plano interactivo"
            ),
        )

    unavailable = [activo for activo in activos if activo.estado != "disponible"]
    if unavailable:
        activos_ref = [_activo_ref(activo) for activo in unavailable]
        raise HTTPException(
            status_code=409,
            detail=f"Los siguientes activos no están disponibles: {activos_ref}",
        )

    area = get_user_area(db, user)
    out_of_scope = [
        _activo_ref(activo)
        for activo in activos
        if activo.item.area_id != area.id
    ]
    if out_of_scope:
        raise HTTPException(
            status_code=403,
            detail=f"Estos activos no pertenecen al catálogo de tu área: {out_of_scope}",
        )

    solicitud = get_active_area_solicitud_for_employee(db, user, payload.empleado_id)
    requested_quantities = get_requested_item_quantities(db, solicitud.id)
    if not requested_quantities:
        raise HTTPException(status_code=409, detail="La solicitud no tiene items solicitados")

    requested_item_ids = set(requested_quantities)
    unrequested = [
        _activo_ref(activo)
        for activo in activos
        if activo.item_id not in requested_item_ids
    ]
    if unrequested:
        raise HTTPException(
            status_code=409,
            detail=f"Estos activos no corresponden a items solicitados: {unrequested}",
        )

    new_assignments_by_item = Counter(activo.item_id for activo in activos)
    delivered_by_item = count_delivered_activos_by_item(db, solicitud.id)
    projected_delivered = {
        item_id: delivered_by_item.get(item_id, 0) + new_assignments_by_item.get(item_id, 0)
        for item_id in requested_item_ids
    }
    over_requested = {
        item_id: delivered
        for item_id, delivered in projected_delivered.items()
        if delivered > requested_quantities[item_id]
    }
    if over_requested:
        raise HTTPException(
            status_code=409,
            detail="La cantidad de activos excede la cantidad solicitada para uno o más items",
        )

    activos_by_id = {activo.id: activo for activo in activos}
    for activo_id in unique_activo_ids:
        db.add(
            ActivoSolicitud(
                solicitud_id=solicitud.id,
                activo_id=activo_id,
                estado="entregado",
                fecha_entrega=date.today(),
            )
        )
        activos_by_id[activo_id].estado = "asignado"

    update_solicitud_items_from_deliveries(
        db,
        solicitud.id,
        projected_delivered,
        user,
        observacion="Asignación de activos",
    )

    db.commit()

    return AsignarActivoResponse(
        solicitud_id=solicitud.id,
        empleado_id=payload.empleado_id,
        activos_asignados=len(payload.activos_ids),
        estado="exitosa",
    )


def update_activo_solicitud_service(
    db: Session,
    user: User,
    activo_solicitud_id: int,
    payload: ActivoSolicitudUpdate,
) -> ActivoSolicitud:
    area = get_user_area(db, user)
    activo_solicitud = db.scalar(
        select(ActivoSolicitud)
        .join(Activo, ActivoSolicitud.activo_id == Activo.id)
        .join(Item, Activo.item_id == Item.id)
        .where(ActivoSolicitud.id == activo_solicitud_id, Item.area_id == area.id)
    )
    if activo_solicitud is None:
        raise HTTPException(status_code=404, detail="Activo solicitud no encontrado en tu área")
    
    estado = payload.estado.strip().lower()
    if estado not in ["entregado", "devuelto", "contestado"]:
        raise HTTPException(status_code=400, detail="Estado no válido")
    
    activo_solicitud.estado = estado
    if estado == "entregado" and activo_solicitud.fecha_entrega is None:
        activo_solicitud.fecha_entrega = date.today()
    if estado == "devuelto" and activo_solicitud.fecha_devolucion is None and payload.fecha_devolucion is None:
        activo_solicitud.fecha_devolucion = date.today()
    if payload.fecha_devolucion:
        activo_solicitud.fecha_devolucion = datetime.fromisoformat(payload.fecha_devolucion).date()
    
    if estado == "entregado":
        solicitud = db.get(Solicitud, activo_solicitud.solicitud_id)
        if solicitud and solicitud.proceso and solicitud.proceso.empleado:
            empleado_email = solicitud.proceso.empleado.email
            empleado_name = solicitud.proceso.empleado.full_name if hasattr(solicitud.proceso.empleado, 'full_name') else None
            from src.services.email import schedule_email, send_delivery_act
            # Always attempt sending acta de entrega to the empleado
            try:
                schedule_email(
                    send_delivery_act(
                        empleado_email,
                        activo_solicitud.activo.item.nombre,
                        activo_solicitud.activo.serial or "",
                        str(activo_solicitud.fecha_entrega or ""),
                        solicitud_codigo=getattr(solicitud, 'codigo', None),
                        empleado_name=empleado_name,
                    )
                )
            except Exception:
                pass
    
    db.commit()
    return activo_solicitud


def _activo_ref(activo: Activo) -> str:
    return activo.serial or f"ID {activo.id}"
