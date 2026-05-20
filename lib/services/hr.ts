import { apiFetch } from "@/lib/http";
import type { CreateOnboardingProcessPayload, OnboardingProcess } from "@/lib/types/onboarding-process";
import type { Page } from "@/lib/types/pagination";
import type { Solicitud } from "@/lib/types/solicitud";
import type {
  Employee,
  EmployeePayload,
  EmployeeUpdatePayload
} from "@/lib/types/employee";

export function listEmployees(authHeader: string, includeAll = false) {
  return apiFetch<Page<Employee>>(
    includeAll ? "/api/empleados/all" : "/api/empleados/",
    undefined,
    authHeader
  );
}

export function getCurrentEmployee(authHeader: string) {
  return apiFetch<Employee>("/api/empleados/current", undefined, authHeader);
}

export function createEmployee(authHeader: string, payload: EmployeePayload) {
  return apiFetch<Employee>(
    "/api/empleados/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateEmployee(
  authHeader: string,
  employeeId: number,
  payload: EmployeeUpdatePayload
) {
  return apiFetch<Employee>(
    `/api/empleados/${employeeId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function deleteEmployee(authHeader: string, employeeId: number) {
  return apiFetch<void>(
    `/api/empleados/${employeeId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}

export function createOnboardingProcess(
  authHeader: string,
  payload: CreateOnboardingProcessPayload
) {
  return apiFetch<OnboardingProcess>(
    "/api/procesos-onboarding/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function listOnboardingProcessRequests(
  authHeader: string,
  procesoId: number
) {
  return apiFetch<Page<Solicitud>>(
    `/api/solicitudes/proceso/${procesoId}`,
    undefined,
    authHeader
  );
}
