"use client";

import { useCallback, useEffect, useState } from "react";
import * as areaOperatorService from "@/lib/services/area-operator";
import type { Page } from "@/lib/types/pagination";
import type {
  AreaOperatorEmployee,
  AreaOperatorRequest,
  OnboardingProcess,
  AreaOperatorDashboardData
} from "@/lib/types/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";

export type AreaOperatorModuleContextValue = {
  // Session
  session: {
    booting: boolean;
    currentUser: any | null;
    canViewAreaOperator: boolean;
  };
  
  // Empleados
  employees: AreaOperatorEmployee[];
  employeesLoading: boolean;
  
  // Solicitudes
  requests: AreaOperatorRequest[];
  requestsLoading: boolean;
  
  // Onboarding
  onboarding: OnboardingProcess[];
  onboardingLoading: boolean;
  
  // Dashboard
  dashboardData: AreaOperatorDashboardData | null;
  dashboardLoading: boolean;
  
  // General
  dataReady: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchEmployees: (search?: string) => Promise<void>;
  fetchRequests: (estado?: string, search?: string) => Promise<void>;
  fetchOnboarding: (estado?: string) => Promise<void>;
  updateOnboarding: (onboardingId: number, estado: string) => Promise<void>;
};

const defaultContextValue: AreaOperatorModuleContextValue = {
  session: {
    booting: true,
    currentUser: null,
    canViewAreaOperator: false
  },
  employees: [],
  employeesLoading: false,
  requests: [],
  requestsLoading: false,
  onboarding: [],
  onboardingLoading: false,
  dashboardData: null,
  dashboardLoading: false,
  dataReady: false,
  loading: false,
  error: null,
  fetchEmployees: async () => {},
  fetchRequests: async () => {},
  fetchOnboarding: async () => {},
  updateOnboarding: async () => {}
};

export function useAreaOperatorModuleState(): AreaOperatorModuleContextValue {
  const session = useAuthSession();
  const [employees, setEmployees] = useState<AreaOperatorEmployee[]>([]);
  const [requests, setRequests] = useState<AreaOperatorRequest[]>([]);
  const [onboarding, setOnboarding] = useState<OnboardingProcess[]>([]);
  const [dashboardData, setDashboardData] = useState<AreaOperatorDashboardData | null>(null);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const areaOperatorPermissionNames = [
    "ver_empleados_area",
    "ver_solicitudes_area",
    "asignar_activos",
    "gestionar_onboarding"
  ];

  const userRoleName =
    session.currentUser?.role && typeof session.currentUser.role === "string"
      ? session.currentUser.role
      : session.currentUser?.role && typeof session.currentUser.role === "object" && "name" in session.currentUser.role
        ? session.currentUser.role.name
        : null;

  const areaOperatorRoles = ["AREA_OPERATOR", "OPERADOR_AREA"];

  const canViewAreaOperator =
    userRoleName !== null && areaOperatorRoles.includes(userRoleName) ||
    session.permissions.some((p) => areaOperatorPermissionNames.includes(p.name));

  const fetchEmployees = useCallback(
    async (search?: string) => {
      if (!session.authHeader) return;
      setEmployeesLoading(true);
      try {
        const data = await areaOperatorService.listAreaEmployees(session.authHeader, search);
        setEmployees(data.items);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar empleados");
      } finally {
        setEmployeesLoading(false);
      }
    },
    [session.authHeader]
  );

  const fetchRequests = useCallback(
    async (estado?: string, search?: string) => {
      if (!session.authHeader) return;
      setRequestsLoading(true);
      try {
        const data = await areaOperatorService.listAreaRequests(session.authHeader, estado, search);
        setRequests(data.items);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar solicitudes");
      } finally {
        setRequestsLoading(false);
      }
    },
    [session.authHeader]
  );

  const fetchOnboarding = useCallback(
    async (estado?: string) => {
      if (!session.authHeader) return;
      setOnboardingLoading(true);
      try {
        const data = await areaOperatorService.listAreaOnboarding(session.authHeader, estado);
        setOnboarding(data.items);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar onboarding");
      } finally {
        setOnboardingLoading(false);
      }
    },
    [session.authHeader]
  );

  const updateOnboarding = useCallback(
    async (onboardingId: number, estado: string) => {
      if (!session.authHeader) return;
      try {
        await areaOperatorService.updateAreaOnboarding(session.authHeader, onboardingId, {
          estado: estado as "registrado" | "en_proceso" | "cerrado"
        });
        await fetchOnboarding();
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al actualizar onboarding");
        throw err;
      }
    },
    [session.authHeader, fetchOnboarding]
  );

  // Load initial data
  useEffect(() => {
    if (!canViewAreaOperator || !session.authHeader) return;

    setDashboardLoading(true);
    Promise.all([fetchEmployees(), fetchRequests(), fetchOnboarding()])
      .then(() => {
        setDashboardData({
          totalEmpleados: employees.length,
          solicitudesPendientes: requests.filter(r => r.estado === "pendiente").length,
          activosAsignados: 0, // Calculate from data
          procesosEnCurso: onboarding.filter(o => o.estado === "en_proceso").length
        });
      })
      .finally(() => setDashboardLoading(false));
  }, [canViewAreaOperator, session.authHeader]);

  return {
    session: {
      booting: session.booting,
      currentUser: session.currentUser,
      canViewAreaOperator
    },
    employees,
    employeesLoading,
    requests,
    requestsLoading,
    onboarding,
    onboardingLoading,
    dashboardData,
    dashboardLoading,
    dataReady: !session.booting && (canViewAreaOperator || !canViewAreaOperator),
    loading: employeesLoading || requestsLoading || onboardingLoading || dashboardLoading,
    error,
    fetchEmployees,
    fetchRequests,
    fetchOnboarding,
    updateOnboarding
  };
}
