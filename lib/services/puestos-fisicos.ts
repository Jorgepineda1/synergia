import { apiFetch } from "@/lib/http";
import type {
  AsignarPuestoPayload,
  AsignarPuestoResponse,
  ColaboradorPuesto,
  PlanoPiso
} from "@/lib/types/puesto-fisico";

export function fetchPlanoPiso(authHeader: string, sede: number, piso: number) {
  return apiFetch<PlanoPiso>(
    `/api/puestos-fisicos/plano?sede=${sede}&piso=${piso}`,
    undefined,
    authHeader
  );
}

export function listColaboradoresPuesto(authHeader: string) {
  return apiFetch<ColaboradorPuesto[]>(
    "/api/puestos-fisicos/colaboradores",
    undefined,
    authHeader
  );
}

export function assignPuestoFisico(
  authHeader: string,
  payload: AsignarPuestoPayload
) {
  return apiFetch<AsignarPuestoResponse>(
    "/api/puestos-fisicos/asignar",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}
