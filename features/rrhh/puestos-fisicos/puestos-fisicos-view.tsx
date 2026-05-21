"use client";

import { useAuthSession } from "@/hooks/use-auth-session";
import { PuestosFisicosPlanner } from "@/features/puestos-fisicos/puestos-fisicos-planner";
import { Panel } from "@/components/ui/panel";

export function PuestosFisicosView() {
  const { authHeader, canReadPuestos, canAssignPuestos, booting } = useAuthSession();

  if (booting) {
    return (
      <Panel title="Puestos físicos">
        <p className="text-sm text-brand-gray">Cargando sesión...</p>
      </Panel>
    );
  }

  return (
    <PuestosFisicosPlanner
      authHeader={authHeader}
      canRead={canReadPuestos}
      canAssign={canAssignPuestos}
      moduleLabel="Recursos Humanos"
      title="Plano interactivo de puestos"
    />
  );
}
