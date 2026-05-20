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
    get_area_solicitud,
)
from src.schemas.solicitud import SolicitudCreate, SolicitudItemCreate, SolicitudEstadoEnum, SolicitudEstadoUpdate


def print_activos_detail(db, solicitud_id):
    """Print detailed activo info including serials from DB."""
    # Query directly from DB
    activos = db.scalars(select(Activo).join(ActivoSolicitud, Activo.id == ActivoSolicitud.activo_id).where(ActivoSolicitud.solicitud_id == solicitud_id)).all()
    enlaces = db.scalars(select(ActivoSolicitud).where(ActivoSolicitud.solicitud_id == solicitud_id)).all()
    print('  Activos en DB:')
    for a in activos:
        print(f'    id={a.id}, item_id={a.item_id}, estado={a.estado}, serial={a.serial}')
    print('  ActivoSolicitud links:')
    for e in enlaces:
        print(f'    id={e.id}, activo_id={e.activo_id}, estado={e.estado}, fecha_entrega={getattr(e, "fecha_entrega", None)}')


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
        creator = db.get(User, 90) or db.scalar(select(User).limit(1))

        payload = SolicitudCreate(area_id=chosen_item.area_id, descripcion='Prueba seriales y entregado')
        sol = create_area_solicitud_service(db, creator, payload)
        item_payload = SolicitudItemCreate(item_id=chosen_item.id, cantidad_solicitada=2)  # 2 items
        si = add_solicitud_item_area_service(db, creator, sol.id, item_payload)
        print(f'Solicitud creada: {sol.id} {sol.codigo}')
        print(f'SolicitudItem creado: {si.id} (cantidad: {si.cantidad_solicitada})')

        print('\n-- After creation (sin activos aun) --')
        print_activos_detail(db, sol.id)

        # Move to en_proceso (should create 2 activos with NULL serials)
        update_solicitud_estado_service(db, creator, sol.id, estado=SolicitudEstadoEnum.EN_PROCESO)
        print('\n-- After EN_PROCESO (debe crear 2 activos) --')
        print_activos_detail(db, sol.id)

        # Move to entregado WITH serials payload
        estado_update = SolicitudEstadoUpdate(
            estado=SolicitudEstadoEnum.ENTREGADO,
            activos=[
                {"solicitud_item_id": si.id, "serial": "SERIAL-001", "entregar": True},
                {"solicitud_item_id": si.id, "serial": "SERIAL-002", "entregar": True},
            ]
        )
        print('\n-- Actualizando a ENTREGADO con serials: SERIAL-001, SERIAL-002 --')
        update_solicitud_estado_service(
            db,
            creator,
            sol.id,
            estado=SolicitudEstadoEnum.ENTREGADO,
            activos=estado_update.activos,
        )
        print('\n-- After ENTREGADO (debe actualizar o crear nuevos con serials) --')
        print_activos_detail(db, sol.id)

        # Query again and commit to ensure persistence
        sol_final = get_area_solicitud(db, creator, sol.id)
        print(f'\n-- Final Solicitud estado: {sol_final.estado} --')

    finally:
        db.close()

if __name__ == '__main__':
    main()
