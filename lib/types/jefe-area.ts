import type { OnboardingProcess } from "@/lib/types/onboarding-process";

const PROCESO_ONBOARDING_ESTADO_LABEL: Record<string, string> = {
  registrado: "Registrado",
  en_proceso: "En proceso",
  cerrado: "Cerrado"
};

export function labelProcesoOnboardingEstado(estado: string): string {
  return PROCESO_ONBOARDING_ESTADO_LABEL[estado] ?? estado.replace(/_/g, " ");
}

export type TipoComputador = "portatil" | "escritorio" | "no_aplica";

export type EspecificacionTecnicaJefe = {
  id: number;
  tipo_computador: TipoComputador;
  software_requerido: string | null;
  tallas_uniforme: string | null;
  fecha_actualizacion: string | null;
};

/** Etapas derivadas del estado del proceso (registrado → en_proceso → cerrado). */
export type PasoSeguimientoOnboarding = {
  orden: number;
  clave: string;
  titulo: string;
  descripcion: string;
  completado: boolean;
  en_curso: boolean;
  pendiente: boolean;
  fecha_referencia: string | null;
};

export type JefeOnboardingProcess = OnboardingProcess & {
  especificacion_tecnica: EspecificacionTecnicaJefe | null;
  /** Presente cuando la API expone `pasos_seguimiento` (jefe de área). */
  pasos_seguimiento?: PasoSeguimientoOnboarding[];
};

export type EspecificacionTecnicaPayload = {
  tipo_computador: TipoComputador;
  software_requerido?: string | null;
  tallas_uniforme?: string | null;
};

/** Valores de `estado` del proceso (API jefe / operador). */
export type JefeOnboardingEstado = "registrado" | "en_proceso" | "cerrado";

export function allowedJefeOnboardingTransitions(
  estado: string
): JefeOnboardingEstado[] {
  if (estado === "registrado") return ["en_proceso", "cerrado"];
  if (estado === "en_proceso") return ["cerrado"];
  return [];
}

export type JefeOnboardingEstadoPayload = {
  estado: JefeOnboardingEstado;
  fecha_cierre?: string | null;
};
