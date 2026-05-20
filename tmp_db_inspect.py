from sqlalchemy import select, func
from src.settings.database import SessionLocal
from src.models.solicitud import Solicitud
from src.models.activo import Activo
from src.models.activo_solicitud import ActivoSolicitud

with SessionLocal() as db:
    total_solicitudes = db.scalar(select(func.count(Solicitud.id)))
    total_activos = db.scalar(select(func.count(Activo.id)))
    total_activo_solicitud = db.scalar(select(func.count(ActivoSolicitud.id)))
    print('TOTAL_SOLICITUDES', total_solicitudes)
    print('TOTAL_ACTIVOS', total_activos)
    print('TOTAL_ACTIVO_SOLICITUD', total_activo_solicitud)
    print('ULTIMAS SOLICITUDES')
    for row in db.execute(select(Solicitud.id, Solicitud.codigo, Solicitud.estado, Solicitud.fecha_creacion).order_by(Solicitud.fecha_creacion.desc()).limit(20)).all():
        print(row)
    print('ULTIMOS ACTIVOS')
    for row in db.execute(select(Activo.id, Activo.serial, Activo.estado).order_by(Activo.id.desc()).limit(20)).all():
        print(row)
