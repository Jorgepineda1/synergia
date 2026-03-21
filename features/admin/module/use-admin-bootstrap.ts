"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import type { AdminModuleSession } from "@/features/admin/module/types";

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
  const router = useRouter();
  const [dataReady, setDataReady] = useState(false);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (session.booting) return;

    if (!session.authHeader || !session.currentUser) {
      clear();
      router.replace("/login");
      return;
    }

    if (hasLoadedRef.current || !session.canViewAdmin) {
      setDataReady(true);
      return;
    }

    hasLoadedRef.current = true;
    void load(session.authHeader, session.canViewAdmin, session.isRoot)
      .catch((err: unknown) => {
        const message =
          err instanceof Error ? err.message : "No se pudo cargar informacion";
        session.setError(message);
      })
      .finally(() => {
        setDataReady(true);
      });
  }, [
    clear,
    load,
    router,
    session,
    session.authHeader,
    session.booting,
    session.canViewAdmin,
    session.currentUser,
    session.isRoot
  ]);

  return {
    dataReady
  };
}
