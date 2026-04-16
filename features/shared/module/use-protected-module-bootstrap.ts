"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type ProtectedModuleSession = {
  authHeader: string | null;
  booting: boolean;
  currentUser: unknown;
  setError: (value: string | null) => void;
};

type UseProtectedModuleBootstrapParams<
  Session extends ProtectedModuleSession,
  LoadArgs extends unknown[]
> = {
  session: Session;
  clear: () => void;
  load: (...args: LoadArgs) => Promise<void>;
  getLoadArgs: (session: Session) => LoadArgs;
  canAccess: (session: Session) => boolean;
  loadErrorMessage: string;
  loginPath?: string;
  refreshKey?: string;
};

export function useProtectedModuleBootstrap<
  Session extends ProtectedModuleSession,
  LoadArgs extends unknown[]
>({
  session,
  clear,
  load,
  getLoadArgs,
  canAccess,
  loadErrorMessage,
  loginPath = "/login",
  refreshKey
}: UseProtectedModuleBootstrapParams<Session, LoadArgs>) {
  const router = useRouter();
  const [dataReady, setDataReady] = useState(false);
  const loadedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (session.booting) {
      return;
    }

    if (!session.authHeader || !session.currentUser) {
      loadedKeyRef.current = null;
      setDataReady(false);
      clear();
      router.replace(loginPath);
      return;
    }

    if (!canAccess(session)) {
      setDataReady(true);
      return;
    }

    const loadArgs = getLoadArgs(session);
    const loadKey = JSON.stringify([refreshKey ?? null, ...loadArgs]);

    if (loadedKeyRef.current === loadKey) {
      setDataReady(true);
      return;
    }

    loadedKeyRef.current = loadKey;
    setDataReady(false);

    void load(...loadArgs)
      .catch((err: unknown) => {
        loadedKeyRef.current = null;
        session.setError(
          err instanceof Error ? err.message : loadErrorMessage
        );
      })
      .finally(() => {
        setDataReady(true);
      });
  }, [
    canAccess,
    clear,
    getLoadArgs,
    load,
    loadErrorMessage,
    loginPath,
    refreshKey,
    router,
    session,
    session.authHeader,
    session.booting,
    session.currentUser
  ]);

  return { dataReady };
}
