import sys
import os
from datetime import datetime, timedelta

sys.path.insert(0, os.getcwd())
from sqlalchemy import select, delete
from src.settings.database import SessionLocal
from src.models.solicitud import Solicitud
from src.models.activo_solicitud import ActivoSolicitud
from src.models.historia_solicitud import HistoriaSolicitud
from src.models.solicitud_item import SolicitudItem


def main():
    db = SessionLocal()
    try:
        # Find solicitudes with codigo like SOL-AREA-43-%
        stmt = select(Solicitud).where(Solicitud.codigo.like('SOL-AREA-43-%'))
        results = db.execute(stmt).scalars().all()
        # Also include any solicitudes created by user 90 in last 7 days with SOL- prefix
        recent_cutoff = datetime.utcnow() - timedelta(days=7)
        stmt2 = select(Solicitud).where(
            (Solicitud.creado_por == 90) & (Solicitud.codigo.like('SOL-%')) & (Solicitud.fecha_creacion >= recent_cutoff)
        )
        results2 = db.execute(stmt2).scalars().all()

        to_delete = {s.id: s for s in results}
        for s in results2:
            to_delete[s.id] = s

        if not to_delete:
            print('No se encontraron solicitudes de prueba para eliminar.')
            return

        print('Solicitudes a eliminar:')
        for s in to_delete.values():
            print(f"- id={s.id} codigo={s.codigo} creado_por={s.creado_por} fecha_creacion={s.fecha_creacion}")

        # Delete dependent rows first to avoid FK constraints
        ids = list(to_delete.keys())
        print('Eliminando filas dependientes...')
        del_activos = delete(ActivoSolicitud).where(ActivoSolicitud.solicitud_id.in_(ids))
        db.execute(del_activos)
        del_hist = delete(HistoriaSolicitud).where(HistoriaSolicitud.solicitud_id.in_(ids))
        db.execute(del_hist)
        del_items = delete(SolicitudItem).where(SolicitudItem.solicitud_id.in_(ids))
        db.execute(del_items)

        # Now delete solicitudes
        del_stmt = delete(Solicitud).where(Solicitud.id.in_(ids))
        db.execute(del_stmt)
        db.commit()
        print(f'Eliminadas {len(ids)} solicitudes y sus dependencias (ids: {ids})')
    finally:
        db.close()


if __name__ == '__main__':
    main()
