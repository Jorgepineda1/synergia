"use client";

import { useCallback, useEffect, useState } from "react";
import * as areaOperatorService from "@/lib/services/area-operator";
import type {
  AreaOperatorEmployee,
  AreaOperatorRequest,
  AreaOperatorDashboardData
} from "@/lib/types/area-operator";
import type { OnboardingProcess } from "@/lib/types/onboarding-process";
import type { SolicitudEstadoPayload } from "@/lib/types/solicitud";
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
  // Assets
  assetsVersion: number;
  bumpAssetsVersion: () => void;
  
  // General
  dataReady: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchEmployees: (search?: string) => Promise<void>;
  fetchRequests: (estado?: string, search?: string) => Promise<void>;
  fetchOnboarding: (estado?: string) => Promise<void>;
  fetchAssets?: (estado?: string) => Promise<void>;
  updateRequestState: (
    solicitudId: number,
    payload: SolicitudEstadoPayload
  ) => Promise<AreaOperatorRequest | null>;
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
  assetsVersion: 0,
  bumpAssetsVersion: () => {},
  fetchEmployees: async () => {},
  fetchRequests: async () => {},
  fetchOnboarding: async () => {},
  updateRequestState: async () => null
};

export function useAreaOperatorModuleState(): AreaOperatorModuleContextValue {
  const session = useAuthSession();
  const [employees, setEmployees] = useState<AreaOperatorEmployee[]>([]);
  const [requests, setRequests] = useState<AreaOperatorRequest[]>([]);
  const [onboarding, setOnboarding] = useState<OnboardingProcess[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [assetsVersion, setAssetsVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const bumpAssetsVersion = useCallback(() => setAssetsVersion((v) => v + 1), []);

  const canViewAreaOperator = session.canViewAreaOperator;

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

  const updateRequestState = useCallback(
    async (
      solicitudId: number,
      payload: SolicitudEstadoPayload
    ) => {
      if (!session.authHeader) return null;
      try {
        const updated = await areaOperatorService.updateAreaRequestState(
          session.authHeader,
          solicitudId,
          payload
        );
        setRequests((previous) =>
          previous.map((request) => (request.id === solicitudId ? updated : request))
        );
        await fetchOnboarding();
        setError(null);
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al actualizar la solicitud");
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
      .finally(() => setDashboardLoading(false));
  }, [canViewAreaOperator, session.authHeader, fetchEmployees, fetchOnboarding, fetchRequests]);

  const dashboardData: AreaOperatorDashboardData = {
    totalEmpleados: employees.length,
    solicitudesPendientes: requests.filter((request) => request.estado === "pendiente").length,
    solicitudesEntregadas: requests.filter((request) => request.estado === "entregado").length,
    procesosEnCurso: onboarding.filter((process) => process.estado === "en_proceso").length
  };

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
    fetchAssets: async () => {},
    updateRequestState,
    assetsVersion,
    bumpAssetsVersion
  };
}
