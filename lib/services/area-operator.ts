import { apiFetch } from "@/lib/http";
import type { Page } from "@/lib/types/pagination";
import type {
  AreaOperatorEmployee,
  AreaOperatorRequest,
  SolicitudHistorial,
  AreaOperatorAsset,
  AssignAssetPayload,
  AssignAssetResponse,
  OnboardingProcess,
  OnboardingUpdatePayload
} from "@/lib/types/area-operator";

// Empleados
export function listAreaEmployees(authHeader: string, search?: string) {
  const searchParam = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch<Page<AreaOperatorEmployee>>(
    `/api/operador-area/empleados${searchParam}`,
    undefined,
    authHeader
  );
}

export function getAreaEmployee(authHeader: string, empleadoId: number) {
  return apiFetch<AreaOperatorEmployee>(
    `/api/operador-area/empleados/${empleadoId}`,
    undefined,
    authHeader
  );
}

// Solicitudes
export function listAreaRequests(
  authHeader: string,
  estado?: string,
  search?: string
) {
  const params = new URLSearchParams();
  if (estado) params.append("estado", estado);
  if (search) params.append("search", search);
  const query = params.toString() ? `?${params.toString()}` : "";
  
  return apiFetch<Page<AreaOperatorRequest>>(
    `/api/operador-area/solicitudes${query}`,
    undefined,
    authHeader
  );
}

export function getAreaRequest(authHeader: string, solicitudId: number) {
  return apiFetch<AreaOperatorRequest>(
    `/api/operador-area/solicitudes/${solicitudId}`,
    undefined,
    authHeader
  );
}

export function listSolicitudHistorial(authHeader: string, solicitudId: number) {
  return apiFetch<SolicitudHistorial[]>(
    `/api/operador-area/solicitudes/${solicitudId}/historial`,
    undefined,
    authHeader
  );
}

// Activos
export function listAreaAssets(authHeader: string, estado?: string) {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  return apiFetch<Page<AreaOperatorAsset>>(
    `/api/operador-area/activos${query}`,
    undefined,
    authHeader
  );
}

export function getAreaAsset(authHeader: string, activoId: number) {
  return apiFetch<AreaOperatorAsset>(
    `/api/operador-area/activos/${activoId}`,
    undefined,
    authHeader
  );
}

export function assignActivos(
  authHeader: string,
  payload: AssignAssetPayload
) {
  return apiFetch<AssignAssetResponse>(
    "/api/operador-area/activos/asignar",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

// Onboarding
export function listAreaOnboarding(authHeader: string, estado?: string) {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  return apiFetch<Page<OnboardingProcess>>(
    `/api/operador-area/onboarding${query}`,
    undefined,
    authHeader
  );
}

export function getAreaOnboarding(authHeader: string, onboardingId: number) {
  return apiFetch<OnboardingProcess>(
    `/api/operador-area/onboarding/${onboardingId}`,
    undefined,
    authHeader
  );
}

export function updateAreaOnboarding(
  authHeader: string,
  onboardingId: number,
  payload: OnboardingUpdatePayload
) {
  return apiFetch<OnboardingProcess>(
    `/api/operador-area/onboarding/${onboardingId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function getEmployeeOnboarding(
  authHeader: string,
  empleadoId: number
) {
  return apiFetch<OnboardingProcess | null>(
    `/api/operador-area/empleados/${empleadoId}/onboarding`,
    undefined,
    authHeader
  );
}
