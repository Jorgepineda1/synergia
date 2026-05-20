import { apiFetch } from "@/lib/http";
import type { Cargo } from "@/lib/types/cargo";
import type { Page } from "@/lib/types/pagination";
import type { Employee } from "@/lib/types/employee";
import type { Area } from "@/lib/types/user";
import type {
  EspecificacionTecnicaJefe,
  EspecificacionTecnicaPayload,
  JefeOnboardingEstadoPayload,
  JefeOnboardingProcess
} from "@/lib/types/jefe-area";

export function listJefeSubordinados(authHeader: string) {
  return apiFetch<Page<Employee>>("/api/empleados/subordinados", undefined, authHeader);
}

export function listJefeAreas(authHeader: string) {
  return apiFetch<Page<Area>>("/api/areas/", undefined, authHeader);
}

export function listJefeCargos(authHeader: string) {
  return apiFetch<Page<Cargo>>("/api/cargos/", undefined, authHeader);
}

export function listJefeOnboarding(
  authHeader: string,
  estado?: string,
  search?: string
) {
  const params = new URLSearchParams();
  if (estado) params.append("estado", estado);
  if (search) params.append("search", search);
  const q = params.toString() ? `?${params.toString()}` : "";
  return apiFetch<Page<JefeOnboardingProcess>>(
    `/api/procesos-onboarding/equipo${q}`,
    undefined,
    authHeader
  );
}

export function getJefeOnboarding(authHeader: string, procesoId: number) {
  return apiFetch<JefeOnboardingProcess>(
    `/api/procesos-onboarding/equipo/${procesoId}`,
    undefined,
    authHeader
  );
}

export function upsertJefeEspecificaciones(
  authHeader: string,
  procesoId: number,
  payload: EspecificacionTecnicaPayload
) {
  return apiFetch<EspecificacionTecnicaJefe>(
    `/api/especificaciones-tecnicas/onboarding/${procesoId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function patchJefeOnboardingEstado(
  authHeader: string,
  procesoId: number,
  payload: JefeOnboardingEstadoPayload
) {
  return apiFetch<JefeOnboardingProcess>(
    `/api/procesos-onboarding/equipo/${procesoId}/estado`,
    {
      method: "PATCH",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}
