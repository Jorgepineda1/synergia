"use client";

import { ModuleNav } from "@/components/layout/module-nav";
import { Panel } from "@/components/ui/panel";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";

export function AreaOperatorModuleShell({ children }: { children: React.ReactNode }) {
  const { session, dataReady } = useAreaOperatorModuleContext();

  if (session.booting || !dataReady || !session.currentUser) {
    return (
      <section className="surface-card rounded-3xl border border-brand-primary/15 p-8 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-primary">
          Operador de Área
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando gestión del área...
        </h1>
      </section>
    );
  }

  if (!session.canViewAreaOperator) {
    return (
      <section className="grid gap-6">
        <ModuleNav
          title="Operador de Área"
          subtitle="Gestión de empleados, solicitudes y activos del área"
        />
        <Panel title="Acceso restringido">
          <p className="text-sm text-brand-gray">
            Tu usuario no tiene permisos para acceder al módulo de operador de área.
          </p>
        </Panel>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <ModuleNav
        title="Operador de Área"
        subtitle="Gestión de empleados, solicitudes y activos del área"
      />
      {children}
    </section>
  );
}
