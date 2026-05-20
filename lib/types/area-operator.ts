import type { Area } from "@/lib/types/user";
import type { Employee } from "@/lib/types/employee";
import type { Solicitud, SolicitudHistorial } from "@/lib/types/solicitud";

export type AreaOperatorEmployee = Employee;
export type AreaOperatorRequest = Solicitud;
export type AreaOperatorRequestItem = {
  id: number;
  solicitud_id: number;
  item_id: number;
  cantidad_solicitada: number;
  estado: string;
  fecha_limite: string | null;
  fecha_entrega: string | null;
  requiere_validacion_jefe: boolean;
  observaciones: string | null;
  item: {
    id: number;
    nombre: string;
    descripcion: string | null;
    tipo_item: string;
    requiere_serial?: boolean;
    area_id: number;
    activo: boolean;
  };
};
export type { SolicitudHistorial };

export type AreaOperatorAsset = {
  id: number;
  nombre: string;
  tipo: string;
  descripcion: string;
  estado: string;
};

export type AssignAssetPayload = {
  empleado_id: number;
  activos_ids: number[];
};

export type AssignAssetResponse = {
  solicitud_id: number;
  empleado_id: number;
  activos_asignados: number;
  estado: string;
};

export type ActivoSolicitud = {
  id: number;
  solicitud_id: number;
  activo_id: number;
  fecha_entrega: string | null;
  fecha_devolucion: string | null;
  estado: string;
  activo: {
    id: number;
    item_id: number;
    serial: string | null;
    estado: string;
    item?: {
      id: number;
      nombre: string;
      area?: Area;
    };
  };
  solicitud?: AreaOperatorRequest;
};

export type AreaOperatorDashboardData = {
  totalEmpleados: number;
  solicitudesPendientes: number;
  solicitudesEntregadas: number;
  procesosEnCurso: number;
};
