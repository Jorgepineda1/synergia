from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.activo_solicitud import ActivoSolicitud
from src.models.solicitud import Solicitud

with SessionLocal() as db:
    print('ACTIVO_SOLICITUD ROWS')
    for row in db.execute(select(ActivoSolicitud.id, ActivoSolicitud.solicitud_id, ActivoSolicitud.activo_id, ActivoSolicitud.estado, ActivoSolicitud.fecha_entrega, ActivoSolicitud.fecha_devolucion).order_by(ActivoSolicitud.id.desc()).all():
        print(row)
    print('SOLICITUD CODES FOR IDs 34-38')
    for id_ in [34, 35, 36, 37, 38]:
        sol = db.get(Solicitud, id_)
        print(id_, sol.codigo if sol else None, sol.estado if sol else None, sol.fecha_creacion if sol else None)
