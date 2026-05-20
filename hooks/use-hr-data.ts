"use client";

import { useCallback, useState } from "react";

import {
  appendSortedById,
  replaceSortedById
} from "@/lib/collections/entity";
import { listActiveAreas, listActiveCargos } from "@/lib/services/admin";
import {
  createOnboardingProcess as createOnboardingProcessService,
  createEmployee as createEmployeeService,
  deleteEmployee as deleteEmployeeService,
  listOnboardingProcessRequests as listOnboardingProcessRequestsService,
  listEmployees,
  updateEmployee as updateEmployeeService
} from "@/lib/services/hr";
import type { Cargo } from "@/lib/types/cargo";
import type {
  Employee,
  EmployeePayload,
  EmployeeUpdatePayload
} from "@/lib/types/employee";
import type {
  CreateOnboardingProcessPayload
} from "@/lib/types/onboarding-process";
import type { Solicitud } from "@/lib/types/solicitud";
import type { Area } from "@/lib/types/user";

export function useHrData() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (authHeader: string, includeAllEmployees: boolean) => {
    setLoading(true);

    try {
      const [employeesData, cargosData, areasData] = await Promise.all([
        listEmployees(authHeader, includeAllEmployees),
        listActiveCargos(authHeader),
        listActiveAreas(authHeader)
      ]);

      setEmployees(employeesData.items);
      setCargos(cargosData.items);
      setAreas(areasData.items);
    } finally {
      setLoading(false);
    }
  }, []);

  const createEmployee = useCallback(async (
    authHeader: string,
    payload: EmployeePayload
  ) => {
    const created = await createEmployeeService(authHeader, payload);
    setEmployees((previous) => appendSortedById(previous, created));
    return created;
  }, []);

  const updateEmployee = useCallback(async (
    authHeader: string,
    employeeId: number,
    payload: EmployeeUpdatePayload
  ) => {
    const updated = await updateEmployeeService(authHeader, employeeId, payload);
    setEmployees((previous) => replaceSortedById(previous, updated));
    return updated;
  }, []);

  const deleteEmployee = useCallback(async (authHeader: string, employeeId: number) => {
    await deleteEmployeeService(authHeader, employeeId);
    setEmployees((previous) =>
      previous.filter((employee) => employee.id !== employeeId)
    );
  }, []);

  const createOnboardingProcess = useCallback(async (
    authHeader: string,
    payload: CreateOnboardingProcessPayload
  ) => {
    const created = await createOnboardingProcessService(authHeader, payload);
    return created;
  }, []);

  const listOnboardingProcessRequests = useCallback(async (
    authHeader: string,
    procesoId: number
  ): Promise<Solicitud[]> => {
    const response = await listOnboardingProcessRequestsService(authHeader, procesoId);
    return response.items;
  }, []);

  const clear = useCallback(() => {
    setEmployees([]);
    setCargos([]);
    setAreas([]);
  }, []);

  return {
    loading,
    employees,
    cargos,
    areas,
    load,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    createOnboardingProcess,
    listOnboardingProcessRequests,
    clear
  };
}
