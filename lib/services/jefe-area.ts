import { apiFetch } from "@/lib/http";
import type { Page } from "@/lib/types/pagination";
import type { Employee } from "@/lib/types/employee";
import type {
  EspecificacionTecnicaJefe,
  EspecificacionTecnicaPayload,
  JefeOnboardingEstadoPayload,
  JefeOnboardingProcess
} from "@/lib/types/jefe-area";

export function listJefeSubordinados(authHeader: string) {
  return apiFetch<Page<Employee>>("/api/jefe-area/subordinados", undefined, authHeader);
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
    `/api/jefe-area/onboarding${q}`,
    undefined,
    authHeader
  );
}

export function getJefeOnboarding(authHeader: string, procesoId: number) {
  return apiFetch<JefeOnboardingProcess>(
    `/api/jefe-area/onboarding/${procesoId}`,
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
    `/api/jefe-area/onboarding/${procesoId}/especificaciones`,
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
    `/api/jefe-area/onboarding/${procesoId}/estado`,
    {
      method: "PATCH",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}
