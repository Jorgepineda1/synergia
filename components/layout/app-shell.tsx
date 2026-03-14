"use client";

import { usePathname, useRouter } from "next/navigation";

import { TopNav } from "@/components/layout/top-nav";
import { MessageBanner } from "@/components/ui/message-banner";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useAuthSessionContext();

  const showShell =
    pathname !== "/" && pathname !== "/login" && pathname !== "/register";

  async function handleRefresh() {
    try {
      await session.refreshSession();
    } catch {
      // handled in session state
    }
  }

  function handleLogout() {
    session.logout();
    router.replace("/login");
  }

  if (!showShell) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
        {children}
      </main>
    );
  }

  return (
    <main className="flex-1 text-ink">
      <TopNav
        canViewAdmin={session.canViewAdmin}
        currentUser={session.currentUser}
        pathname={pathname}
        loading={session.loading}
        onRefresh={session.currentUser ? handleRefresh : undefined}
        onLogout={session.currentUser ? handleLogout : undefined}
      />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        {session.error ? (
          <MessageBanner variant="error" message={session.error} />
        ) : null}
        {session.notice ? (
          <MessageBanner variant="success" message={session.notice} />
        ) : null}

        {children}
      </div>
    </main>
  );
}
