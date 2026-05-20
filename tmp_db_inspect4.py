from sqlalchemy import select
from src.settings.database import SessionLocal
from src.models.activo_solicitud import ActivoSolicitud
from src.models.activo import Activo
from src.models.solicitud import Solicitud

with SessionLocal() as db:
    for solicitud_id in [34, 36, 37, 38]:
        print('SOLICITUD_ID', solicitud_id)
        rows = db.execute(
            select(
                ActivoSolicitud.id,
                ActivoSolicitud.solicitud_id,
                ActivoSolicitud.activo_id,
                ActivoSolicitud.estado,
                ActivoSolicitud.fecha_entrega,
                ActivoSolicitud.fecha_devolucion,
                Activo.serial,
                Activo.estado.label('activo_estado')
            ).join(Activo, ActivoSolicitud.activo_id == Activo.id)
            .where(ActivoSolicitud.solicitud_id == solicitud_id)
        ).all()
        for row in rows:
            print(row)
