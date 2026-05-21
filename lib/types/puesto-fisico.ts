export type PuestoCelda = {
  activo_id: number;
  serial: string;
  sede: number;
  piso: number;
  seccion: number;
  numero: number;
  disponible: boolean;
  ocupante_empleado_id: number | null;
  ocupante_nombre: string | null;
};

export type PuestoSeccion = {
  seccion: number;
  label: string;
  puestos: PuestoCelda[];
};

export type PlanoPiso = {
  sede: number;
  sede_label: string;
  piso: number;
  label: string;
  secciones: PuestoSeccion[];
  area_nombre: string;
};

export type ColaboradorPuesto = {
  empleado_id: number;
  empleado_nombre: string;
  proceso_id: number;
  proceso_codigo: string | null;
  solicitud_id: number | null;
  proceso_estado: string | null;
  puede_asignar: boolean;
  motivo_bloqueo: string | null;
  puesto_asignado_serial: string | null;
  puesto_asignado_activo_id: number | null;
};

export type AsignarPuestoPayload = {
  empleado_id: number;
  activo_id: number;
};

export type AsignarPuestoResponse = {
  solicitud_id: number;
  empleado_id: number;
  activo_id: number;
  serial: string;
  estado: string;
};
