"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";
import * as jefeAreaService from "@/lib/services/jefe-area";
import type { Cargo } from "@/lib/types/cargo";
import type { Employee } from "@/lib/types/employee";
import type {
  EspecificacionTecnicaPayload,
  JefeOnboardingEstadoPayload,
  JefeOnboardingProcess
} from "@/lib/types/jefe-area";
import type { Area } from "@/lib/types/user";

export type JefeAreaModuleContextValue = {
  session: {
    booting: boolean;
    currentUser: unknown;
    canViewJefeArea: boolean;
    canEditEspecificacionesOnboarding: boolean;
    authHeader: string | null;
  };
  subordinados: Employee[];
  onboarding: JefeOnboardingProcess[];
  areas: Area[];
  cargos: Cargo[];
  subordinadosLoading: boolean;
  onboardingLoading: boolean;
  dataReady: boolean;
  error: string | null;
  fetchSubordinados: () => Promise<void>;
  fetchOnboarding: (estado?: string, search?: string) => Promise<void>;
  fetchProceso: (procesoId: number) => Promise<JefeOnboardingProcess>;
  saveEspecificaciones: (
    procesoId: number,
    payload: EspecificacionTecnicaPayload
  ) => Promise<void>;
  updateOnboardingEstado: (
    procesoId: number,
    payload: JefeOnboardingEstadoPayload
  ) => Promise<JefeOnboardingProcess>;
};

export function useJefeAreaModuleState(): JefeAreaModuleContextValue {
  const session = useAuthSession();
  const [subordinados, setSubordinados] = useState<Employee[]>([]);
  const [onboarding, setOnboarding] = useState<JefeOnboardingProcess[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [subordinadosLoading, setSubordinadosLoading] = useState(false);
  const [onboardingLoading, setOnboardingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubordinados = useCallback(async () => {
    if (!session.authHeader) return;
    setSubordinadosLoading(true);
    try {
      const data = await jefeAreaService.listJefeSubordinados(session.authHeader);
      setSubordinados(data.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar el equipo");
    } finally {
      setSubordinadosLoading(false);
    }
  }, [session.authHeader]);

  const fetchCatalogContext = useCallback(async () => {
    if (!session.authHeader) return;
    try {
      const [areasData, cargosData] = await Promise.all([
        jefeAreaService.listJefeAreas(session.authHeader),
        jefeAreaService.listJefeCargos(session.authHeader)
      ]);
      setAreas(areasData.items);
      setCargos(cargosData.items);
      setError(null);
    } catch (err) {
      setAreas([]);
      setCargos([]);
    }
  }, [session.authHeader]);

  const fetchOnboarding = useCallback(
    async (estado?: string, search?: string) => {
      if (!session.authHeader) return;
      setOnboardingLoading(true);
      try {
        const data = await jefeAreaService.listJefeOnboarding(
          session.authHeader,
          estado,
          search
        );
        setOnboarding(data.items);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al cargar onboarding"
        );
      } finally {
        setOnboardingLoading(false);
      }
    },
    [session.authHeader]
  );

  const fetchProceso = useCallback(
    async (procesoId: number) => {
      if (!session.authHeader) {
        throw new Error("Sin sesión");
      }
      return jefeAreaService.getJefeOnboarding(session.authHeader, procesoId);
    },
    [session.authHeader]
  );

  const saveEspecificaciones = useCallback(
    async (procesoId: number, payload: EspecificacionTecnicaPayload) => {
      if (!session.authHeader) return;
      await jefeAreaService.upsertJefeEspecificaciones(
        session.authHeader,
        procesoId,
        payload
      );
      await fetchOnboarding();
    },
    [session.authHeader, fetchOnboarding]
  );

  const updateOnboardingEstado = useCallback(
    async (procesoId: number, payload: JefeOnboardingEstadoPayload) => {
      if (!session.authHeader) {
        throw new Error("Sin sesión");
      }
      const updated = await jefeAreaService.patchJefeOnboardingEstado(
        session.authHeader,
        procesoId,
        payload
      );
      await fetchOnboarding();
      return updated;
    },
    [session.authHeader, fetchOnboarding]
  );

  useEffect(() => {
    if (!session.canViewJefeArea || !session.authHeader) return;
    void fetchSubordinados();
    void fetchOnboarding();
    void fetchCatalogContext();
  }, [
    session.canViewJefeArea,
    session.authHeader,
    fetchSubordinados,
    fetchOnboarding,
    fetchCatalogContext
  ]);

  return {
    session: {
      booting: session.booting,
      currentUser: session.currentUser,
      canViewJefeArea: session.canViewJefeArea,
      canEditEspecificacionesOnboarding: session.canEditEspecificacionesOnboarding,
      authHeader: session.authHeader
    },
    subordinados,
    onboarding,
    areas,
    cargos,
    subordinadosLoading,
    onboardingLoading,
    dataReady: !session.booting,
    error,
    fetchSubordinados,
    fetchOnboarding,
    fetchProceso,
    saveEspecificaciones,
    updateOnboardingEstado
  };
}
