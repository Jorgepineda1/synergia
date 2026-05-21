"use client";

import { PuestosFisicosPlanner } from "@/features/puestos-fisicos/puestos-fisicos-planner";
import { Panel } from "@/components/ui/panel";
import { useAuthSession } from "@/hooks/use-auth-session";

export function AreaOperatorPuestosFisicosView() {
  const { authHeader, canViewSgPuestos, canAssignPuestos, booting } = useAuthSession();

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
      canRead={canViewSgPuestos}
      canAssign={canAssignPuestos}
      moduleLabel="Operador de Área · Servicios Generales"
      title="Asignación de puestos físicos"
    />
  );
}
