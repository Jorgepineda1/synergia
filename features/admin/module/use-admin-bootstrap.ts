"use client";

import type { AdminModuleSession } from "@/features/admin/module/types";
import { useProtectedModuleBootstrap } from "@/features/shared/module/use-protected-module-bootstrap";

type UseAdminBootstrapParams = {
  session: AdminModuleSession;
  clear: () => void;
  load: (authHeader: string, canViewAdmin: boolean, isRoot: boolean) => Promise<void>;
};

export function useAdminBootstrap({
  session,
  clear,
  load
}: UseAdminBootstrapParams) {
  return useProtectedModuleBootstrap({
    session,
    clear,
    load,
    canAccess: (currentSession) => currentSession.canViewAdmin,
    getLoadArgs: (currentSession) => [
      currentSession.authHeader!,
      currentSession.canViewAdmin,
      currentSession.isRoot
    ] as const,
    loadErrorMessage: "No se pudo cargar informacion"
  });
}
