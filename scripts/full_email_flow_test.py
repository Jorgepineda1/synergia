import sys
import os
import asyncio

sys.path.insert(0, os.getcwd())
from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.item import Item
from src.models.user import User
from src.services.solicitud_service import (
    create_area_solicitud_service,
    add_solicitud_item_area_service,
    update_solicitud_estado_service,
)
from src.services.email import send_new_solicitud, send_delivery_act
from src.schemas.solicitud import SolicitudCreate, SolicitudItemCreate, SolicitudEstadoEnum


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

        payload = SolicitudCreate(area_id=chosen_item.area_id, descripcion='Prueba completa con email')
        sol = create_area_solicitud_service(db, creator, payload)
        item_payload = SolicitudItemCreate(item_id=chosen_item.id, cantidad_solicitada=1)
        si = add_solicitud_item_area_service(db, creator, sol.id, item_payload)

        # Send creation email synchronously and report result
        operator = db.get(User, sol.usuario_id)
        operador_name = getattr(operator, 'full_name', None) if operator is not None else None
        fecha_lim = sol.fecha_limite.isoformat() if sol.fecha_limite else None
        print('\n[TEST] Enviando email de nueva solicitud...')
        try:
            asyncio.run(send_new_solicitud(operator.email, operador_name, sol.codigo, sol.descripcion, sol.area.name if sol.area else None, fecha_lim))
            print('[TEST] Envío de nueva solicitud completado')
        except Exception as exc:
            print('[TEST] Envío de nueva solicitud falló:', exc)

        # Move to en_proceso
        update_solicitud_estado_service(db, creator, sol.id, estado=SolicitudEstadoEnum.EN_PROCESO)
        print('[TEST] Estado cambiado a en_proceso')

        # Move to entregado
        update_solicitud_estado_service(db, creator, sol.id, estado=SolicitudEstadoEnum.ENTREGADO)
        print('[TEST] Estado cambiado a entregado')

        # Send delivery email to creator (simulate acta de entrega)
        print('\n[TEST] Enviando email de entrega...')
        try:
            # use first solicitud item name
            item_name = chosen_item.name if hasattr(chosen_item, 'name') else 'Item'
            serial = 'TEST-SERIAL-001'
            fecha_entrega = '2026-05-19'
            asyncio.run(send_delivery_act(creator.email, item_name, serial, fecha_entrega, solicitud_codigo=sol.codigo, empleado_name=getattr(creator, 'full_name', None)))
            print('[TEST] Envío de acta de entrega completado')
        except Exception as exc:
            print('[TEST] Envío de acta de entrega falló:', exc)

    finally:
        db.close()

if __name__ == '__main__':
    main()
