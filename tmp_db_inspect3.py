from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.solicitud import Solicitud
from src.models.solicitud_item import SolicitudItem

with SessionLocal() as db:
    stmt = select(Solicitud).where(Solicitud.codigo.ilike('SOL-AREA-43-%')).order_by(Solicitud.fecha_creacion.desc())
    for solicitud in db.scalars(stmt).all():
        print('SOLICITUD', solicitud.id, solicitud.codigo, solicitud.estado, solicitud.descripcion, solicitud.fecha_creacion)
        items = db.scalars(select(SolicitudItem).where(SolicitudItem.solicitud_id == solicitud.id)).all()
        for item in items:
            print('  ITEM', item.id, item.item_id, item.cantidad_solicitada, item.estado, item.fecha_limite, item.requiere_validacion_jefe, item.observaciones)
