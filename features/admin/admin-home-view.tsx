"use client";

import { API_BASE_URL } from "@/lib/config";
import { IntegrationStatusPanel } from "@/features/admin/integration-status-panel";
import { SessionSummary } from "@/features/admin/session-summary";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

export function AdminHomeView() {
  const { session } = useAdminModuleContext();

  if (!session.currentUser) return null;

  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <SessionSummary currentUser={session.currentUser} />
      <IntegrationStatusPanel
        apiBaseUrl={API_BASE_URL}
        isRoot={session.isRoot}
        canViewAdmin={session.canViewAdmin}
        permissionsCount={session.permissions.length}
      />
    </section>
  );
}
