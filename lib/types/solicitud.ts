import type { Area, UserRead } from "@/lib/types/user";

export const SOLICITUD_ESTADOS = [
  "pendiente",
  "en_proceso",
  "entregado",
  "completada",
  "rechazada"
] as const;

export type SolicitudEstado = (typeof SOLICITUD_ESTADOS)[number];

export type Solicitud = {
  id: number;
  codigo: string;
  empleado_nombre?: string | null;
  area_nombre?: string | null;
  descripcion: string | null;
  estado: SolicitudEstado | string;
  fecha_creacion: string;
  fecha_actualizacion: string | null;
  usuario_id: number;
  creado_por: number;
  onboarding_id: number | null;
  area_id: number | null;
  fecha_limite: string | null;
  fecha_entrega: string | null;
  responsable_asignado: number | null;
  operator_id: number | null;
  usuario?: UserRead;
  area?: Area;
  items?: SolicitudItem[];
};

export type SolicitudItem = {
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
    tipo_item: string | null;
    requiere_serial: boolean;
    area_id: number;
    activo: boolean;
    area?: Area;
  };
};

export type CreateSolicitudPayload = {
  area_id: number;
  descripcion?: string | null;
  fecha_limite?: string | null;
};

export type SolicitudHistorial = {
  id: number;
  solicitud_id: number;
  estado_anterior: string;
  estado_nuevo: string;
  fecha_cambio: string;
  usuario_id: number;
  observacion: string | null;
};

export type SolicitudEstadoPayload = {
  estado: SolicitudEstado;
  observacion?: string | null;
  usuario_id?: number | null;
  activos?: {
    solicitud_item_id: number;
    serial?: string | null;
    entregar?: boolean;
  }[] | null;
};

const SOLICITUD_ESTADO_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  entregado: "Entregado",
  completada: "Completada",
  rechazada: "Rechazada"
};

export function labelSolicitudEstado(estado: string) {
  return SOLICITUD_ESTADO_LABELS[estado] ?? estado.replace(/_/g, " ");
}

export function allowedSolicitudTransitions(estado: string): SolicitudEstado[] {
  if (estado === "pendiente") return ["en_proceso", "rechazada"];
  if (estado === "en_proceso") return ["entregado", "rechazada"];
  return [];
}
