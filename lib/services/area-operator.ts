import { apiFetch } from "@/lib/http";
import type { Page } from "@/lib/types/pagination";
import type {
  AreaOperatorAsset,
  AreaOperatorRequest,
  AreaOperatorRequestItem,
  SolicitudHistorial,
  ActivoSolicitud,
  AssignAssetPayload,
  AssignAssetResponse
} from "@/lib/types/area-operator";
import type { Employee } from "@/lib/types/employee";
import type { OnboardingProcess } from "@/lib/types/onboarding-process";
import type { Area } from "@/lib/types/user";
import type { SolicitudEstadoPayload } from "@/lib/types/solicitud";

// Empleados
export function listAreaEmployees(authHeader: string, search?: string) {
  const searchParam = search ? `?search=${encodeURIComponent(search)}` : "";
  return apiFetch<Page<Employee>>(
    `/api/empleados/area${searchParam}`,
    undefined,
    authHeader
  );
}

export function getAreaEmployee(authHeader: string, empleadoId: number) {
  return apiFetch<Employee>(
    `/api/empleados/area/${empleadoId}`,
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
    `/api/solicitudes/area${query}`,
    undefined,
    authHeader
  );
}

export function getAreaRequest(authHeader: string, solicitudId: number) {
  return apiFetch<AreaOperatorRequest>(
    `/api/solicitudes/area/${solicitudId}`,
    undefined,
    authHeader
  );
}

export function listAreaRequestItems(authHeader: string, solicitudId: number) {
  return apiFetch<AreaOperatorRequestItem[]>(
    `/api/solicitudes/area/${solicitudId}/items`,
    undefined,
    authHeader
  );
}

export function listSolicitudHistorial(authHeader: string, solicitudId: number) {
  return apiFetch<SolicitudHistorial[]>(
    `/api/solicitudes/area/${solicitudId}/historial`,
    undefined,
    authHeader
  );
}

export function updateAreaRequestState(
  authHeader: string,
  solicitudId: number,
  payload: SolicitudEstadoPayload
) {
  return apiFetch<AreaOperatorRequest>(
    `/api/solicitudes/area/${solicitudId}/estado`,
    {
      method: "PATCH",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

// Activos
export function listAreaAssets(authHeader: string, estado?: string) {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  return apiFetch<Page<ActivoSolicitud>>(
    `/api/activos/${query}`,
    undefined,
    authHeader
  );
}

export function getAreaAsset(authHeader: string, activoId: number) {
  return apiFetch<AreaOperatorAsset>(
    `/api/activos/${activoId}`,
    undefined,
    authHeader
  );
}

export function assignActivos(
  authHeader: string,
  payload: AssignAssetPayload
) {
  return apiFetch<AssignAssetResponse>(
    "/api/activos/asignar",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function getActivoSolicitud(authHeader: string, activoSolicitudId: number) {
  return apiFetch<ActivoSolicitud>(
    `/api/activos/solicitud/${activoSolicitudId}`,
    undefined,
    authHeader
  );
}

export function updateActivoSolicitud(
  authHeader: string,
  activoSolicitudId: number,
  payload: { estado: string; fecha_devolucion?: string }
) {
  return apiFetch<{ message: string }>(
    `/api/activos/solicitud/${activoSolicitudId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

// Onboarding
export function listAreaOnboarding(authHeader: string, estado?: string) {
  const query = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  return apiFetch<Page<OnboardingProcess>>(
    `/api/procesos-onboarding/area${query}`,
    undefined,
    authHeader
  );
}

export function listAreas(authHeader: string) {
  return apiFetch<Page<Area>>("/api/areas/", undefined, authHeader);
}

export type CreateAreaRequestPayload = {
  area_id: number;
  descripcion?: string | null;
  fecha_limite?: string | null;
};

export type CreateAreaRequestItemPayload = {
  item_id: number;
  cantidad_solicitada?: number;
  fecha_limite?: string | null;
  requiere_validacion_jefe?: boolean;
  observaciones?: string | null;
};

export function createAreaRequest(
  authHeader: string,
  payload: CreateAreaRequestPayload
) {
  return apiFetch<AreaOperatorRequest>(
    "/api/solicitudes/area",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function addAreaRequestItem(
  authHeader: string,
  solicitudId: number,
  payload: CreateAreaRequestItemPayload
) {
  return apiFetch<AreaOperatorRequestItem>(
    `/api/solicitudes/area/${solicitudId}/items`,
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function getAreaOnboarding(authHeader: string, onboardingId: number) {
  return apiFetch<OnboardingProcess>(
    `/api/procesos-onboarding/area/${onboardingId}`,
    undefined,
    authHeader
  );
}

export function getEmployeeOnboarding(
  authHeader: string,
  empleadoId: number
) {
  return apiFetch<OnboardingProcess | null>(
    `/api/procesos-onboarding/empleados/${empleadoId}/activo`,
    undefined,
    authHeader
  );
}
