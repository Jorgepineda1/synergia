"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  getSessionRedirectPath,
  isPublicPath
} from "@/lib/auth/session-routing";
import { TopNav } from "@/components/layout/top-nav";
import { useAuthSessionContext } from "@/providers/auth-session-provider";
import { useFeedback } from "@/providers/feedback-provider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const feedback = useFeedback();
  const session = useAuthSessionContext();

  const showShell = !isPublicPath(pathname);
  const redirectPath = useMemo(() => {
    if (session.booting) {
      return null;
    }

    return getSessionRedirectPath(pathname, session);
  }, [
    pathname,
    session,
    session.booting,
    session.canViewAdmin,
    session.canViewHr,
    session.canViewAreaOperator,
    session.isAuthenticated
  ]);

  useEffect(() => {
    if (!redirectPath || redirectPath === pathname) return;
    router.replace(redirectPath);
  }, [pathname, redirectPath, router]);

  async function handleRefresh() {
    try {
      await session.refreshSession();
    } catch {
      // handled in session state
    }
  }

  async function handleLogout() {
    const confirmed = await feedback.confirm({
      variant: "danger",
      title: "Cerrar sesion",
      description: "Se cerrara tu sesion actual y volveras a la pantalla de acceso.",
      confirmLabel: "Cerrar sesion"
    });

    if (!confirmed) return;

    session.logout();
    router.replace("/login");
  }

  if (redirectPath && redirectPath !== pathname) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
        <div className="surface-card rounded-[2rem] border px-8 py-10 backdrop-blur">
          <h1 className="text-2xl font-semibold text-ink">Redirigiendo...</h1>
        </div>
      </main>
    );
  }

  if (!showShell) {
    return (
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
        {children}
      </main>
    );
  }

  return (
    <main className="min-h-0 flex-1 overflow-hidden text-ink">
      <div className="mx-auto flex h-full w-full max-w-[1600px] gap-3 overflow-hidden px-3 py-3 sm:px-5 sm:py-4 lg:gap-6 lg:px-8">
        <TopNav
          access={{
            canViewAdmin: session.canViewAdmin,
            canViewHr: session.canViewHr,
            canReadPuestos: session.canReadPuestos,
            canViewSgPuestos: session.canViewSgPuestos,
            canViewAreaOperator: session.canViewAreaOperator,
            canViewJefeArea: session.canViewJefeArea
          }}
          currentUser={session.currentUser}
          pathname={pathname}
          loading={session.loading}
          onRefresh={session.currentUser ? handleRefresh : undefined}
          onLogout={session.currentUser ? handleLogout : undefined}
        />
        <div className="min-w-0 flex-1 overflow-hidden pt-20 lg:pt-0">
          <div className="flex h-full flex-col gap-4 overflow-hidden lg:gap-6 lg:py-2">
            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
