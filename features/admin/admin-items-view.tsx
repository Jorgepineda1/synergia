"use client";

import { ItemsManagementView } from "@/features/onboarding-catalog/items-management-view";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

export function AdminItemsView() {
  const { areas, session } = useAdminModuleContext();

  return (
    <ItemsManagementView
      authHeader={session.authHeader}
      areas={areas}
      title="Items del catalogo"
    />
  );
}
