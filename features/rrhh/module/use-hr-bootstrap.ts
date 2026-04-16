"use client";

import type { HrModuleSession } from "@/features/rrhh/module/types";
import { useProtectedModuleBootstrap } from "@/features/shared/module/use-protected-module-bootstrap";

type UseHrBootstrapParams = {
  session: HrModuleSession;
  clear: () => void;
  load: (authHeader: string, includeAllEmployees: boolean) => Promise<void>;
  refreshKey?: string;
};

export function useHrBootstrap({
  session,
  clear,
  load,
  refreshKey
}: UseHrBootstrapParams) {
  return useProtectedModuleBootstrap({
    session,
    clear,
    load,
    canAccess: (currentSession) => currentSession.canViewHr,
    getLoadArgs: (currentSession) => [currentSession.authHeader!, false] as const,
    loadErrorMessage: "No se pudo cargar RRHH",
    refreshKey
  });
}
