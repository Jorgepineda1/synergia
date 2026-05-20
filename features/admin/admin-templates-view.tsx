"use client";

import { TemplatesManagementView } from "@/features/onboarding-catalog/templates-management-view";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

export function AdminTemplatesView() {
  const { cargos, session } = useAdminModuleContext();

  return (
    <TemplatesManagementView
      authHeader={session.authHeader}
      cargos={cargos}
      title="Plantillas de onboarding"
    />
  );
}
