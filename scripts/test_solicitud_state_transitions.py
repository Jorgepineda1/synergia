import sys
import os
from datetime import date

sys.path.insert(0, os.getcwd())
from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.item import Item
from src.models.user import User
from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud
from src.services.solicitud_service import (
    create_area_solicitud_service,
    add_solicitud_item_area_service,
    update_solicitud_estado_service,
)
from src.schemas.solicitud import SolicitudCreate, SolicitudItemCreate, SolicitudEstadoEnum


def print_activos_for_solicitud(db, solicitud_id):
    activos = db.scalars(select(Activo).join(ActivoSolicitud, Activo.id == ActivoSolicitud.activo_id).where(ActivoSolicitud.solicitud_id == solicitud_id)).all()
    enlaces = db.scalars(select(ActivoSolicitud).where(ActivoSolicitud.solicitud_id == solicitud_id)).all()
    print('Activos:', [(a.id, a.item_id, a.estado) for a in activos])
    print('ActivoSolicitud links:', [(e.id, e.activo_id, e.estado, getattr(e, 'fecha_entrega', None)) for e in enlaces])


def main():
    db = SessionLocal()
    try:
        # choose an active item with operator
        items = db.scalars(select(Item).where(Item.activo == True)).all()
        chosen_item = None
        for it in items:
            operator = db.scalar(
                select(User).join(User.role).where(User.area_id == it.area_id, User.role.has(name='OPERADOR_AREA')).limit(1)
            )
            if operator is not None:
                chosen_item = it
                break
        if chosen_item is None:
            print('No item found. Abort.')
            return
        user = db.get(User, 90) or db.scalar(select(User).limit(1))

        payload = SolicitudCreate(area_id=chosen_item.area_id, descripcion='Prueba flujo completo')
        sol = create_area_solicitud_service(db, user, payload)
        item_payload = SolicitudItemCreate(item_id=chosen_item.id, cantidad_solicitada=1)
        si = add_solicitud_item_area_service(db, user, sol.id, item_payload)

        print('\n-- After creation --')
        print_activos_for_solicitud(db, sol.id)

        # en_proceso
        update_solicitud_estado_service(db, user, sol.id, estado=SolicitudEstadoEnum.EN_PROCESO)
        print('\n-- After en_proceso --')
        print_activos_for_solicitud(db, sol.id)

        # entregado
        update_solicitud_estado_service(db, user, sol.id, estado=SolicitudEstadoEnum.ENTREGADO)
        print('\n-- After entregado --')
        print_activos_for_solicitud(db, sol.id)

        # rechazado
        update_solicitud_estado_service(db, user, sol.id, estado=SolicitudEstadoEnum.RECHAZADA)
        print('\n-- After rechazado --')
        print_activos_for_solicitud(db, sol.id)

    finally:
        db.close()

if __name__ == '__main__':
    main()
