import type { Cargo } from "@/lib/types/cargo";
import type { Employee } from "@/lib/types/employee";

export type AreaOperatorEmployee = {
  id: number;
  nombre: string;
  email: string;
  numero_documento: string;
  cargo_id: number;
  jefe_id: number | null;
};

export type AreaOperatorRequest = {
  id: number;
  codigo: string;
  descripcion: string | null;
  estado: string;
  fecha_creacion: string;
  fecha_actualizacion: string | null;
  usuario_id: number;
  creado_por: number;
};

export type SolicitudHistorial = {
  id: number;
  solicitud_id: number;
  estado_anterior: string;
  estado_nuevo: string;
  fecha_cambio: string;
  usuario_id: number;
};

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

export type OnboardingProcess = {
  id: number;
  codigo_proceso: string;
  empleado_id: number;
  fecha_ingreso: string;
  estado: string;
  fecha_creacion: string;
  fecha_cierre: string | null;
};

export type OnboardingUpdatePayload = {
  estado: "registrado" | "en_proceso" | "cerrado";
  fecha_cierre?: string;
};

export type AreaOperatorDashboardData = {
  totalEmpleados: number;
  solicitudesPendientes: number;
  activosAsignados: number;
  procesosEnCurso: number;
};
