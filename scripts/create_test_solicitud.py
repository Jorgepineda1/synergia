import sys
import os
from datetime import date, timedelta

sys.path.insert(0, os.getcwd())
from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.item import Item
from src.models.user import User
from src.services.solicitud_service import (
    create_area_solicitud_service,
    add_solicitud_item_area_service,
    update_solicitud_estado_service,
    get_solicitud_area_service,
)
from src.schemas.solicitud import SolicitudCreate, SolicitudItemCreate, SolicitudEstadoEnum


def main():
    db = SessionLocal()
    try:
        # Find an active item whose area has an operator
        items = db.scalars(select(Item).where(Item.activo == True)).all()
        chosen_item = None
        for it in items:
            # check operator exists in area
            operator = db.scalar(
                select(User).join(User.role).where(User.area_id == it.area_id, User.role.has(name="OPERADOR_AREA")).limit(1)
            )
            if operator is not None:
                chosen_item = it
                break
        if chosen_item is None:
            print('No se encontró un item activo con operador en su área. Abortando.')
            return

        # Use user 90 if exists as creator, else any user
        user = db.get(User, 90) or db.scalar(select(User).limit(1))

        payload = SolicitudCreate(area_id=chosen_item.area_id, descripcion='Prueba automática de solicitud con item')
        solicitud = create_area_solicitud_service(db, user, payload)
        print('Solicitud creada:', solicitud.id, solicitud.codigo)

        item_payload = SolicitudItemCreate(item_id=chosen_item.id, cantidad_solicitada=1)
        solicitud_item = add_solicitud_item_area_service(db, user, solicitud.id, item_payload)
        print('SolicitudItem creado:', solicitud_item.id, solicitud_item.item_id)

        # Transition to en_proceso -> should create activos en estado en_proceso
        solicitud_after = update_solicitud_estado_service(db, user, solicitud.id, estado=SolicitudEstadoEnum.EN_PROCESO)
        print('Estado tras EN_PROCESO:', solicitud_after.estado)

        # Query activos linked to solicitud
        from src.models.activo import Activo
        from src.models.activo_solicitud import ActivoSolicitud
        activos = db.scalars(select(Activo).join(ActivoSolicitud, Activo.id == ActivoSolicitud.activo_id).where(ActivoSolicitud.solicitud_id == solicitud.id)).all()
        print('Activos creados (en_proceso):', [(a.id, a.item_id, a.estado) for a in activos])

        # Now transition to entregado (no payload) -> should create activos with estado asignado/entregado
        solicitud_after_ent = update_solicitud_estado_service(db, user, solicitud.id, estado=SolicitudEstadoEnum.ENTREGADO)
        print('Estado tras ENTREGADO:', solicitud_after_ent.estado)
        activos_all = db.scalars(select(Activo).join(ActivoSolicitud, Activo.id == ActivoSolicitud.activo_id).where(ActivoSolicitud.solicitud_id == solicitud.id)).all()
        print('Activos finales:', [(a.id, a.item_id, a.estado) for a in activos_all])
        enlaces = db.scalars(select(ActivoSolicitud).where(ActivoSolicitud.solicitud_id == solicitud.id)).all()
        print('ActivoSolicitud links:', [(e.id, e.activo_id, e.estado, getattr(e, 'fecha_entrega', None)) for e in enlaces])

    finally:
        db.close()


if __name__ == '__main__':
    main()
