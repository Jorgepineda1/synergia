"use client";

import { ModuleNav } from "@/components/layout/module-nav";
import { Panel } from "@/components/ui/panel";
import { useHrModuleContext } from "@/features/rrhh/hr-module-provider";

export function HrModuleShell({ children }: { children: React.ReactNode }) {
  const { dataReady, session } = useHrModuleContext();

  if (session.booting || !dataReady || !session.currentUser) {
    return (
      <section className="surface-card rounded-3xl border border-brand-primary/15 p-8 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-primary">
          Modulo RRHH
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando talento humano...
        </h1>
      </section>
    );
  }

  if (!session.canViewHr) {
    return (
      <section className="grid gap-6">
        <ModuleNav
          title="Modulo RRHH"
          subtitle="Operacion de talento humano y estructura laboral"
        />
        <Panel title="Acceso restringido">
          <p className="text-sm text-brand-gray">
            Tu usuario no tiene permisos para consultar el modulo de RRHH.
          </p>
        </Panel>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <ModuleNav
        title="Modulo RRHH"
        subtitle="Operacion de talento humano y estructura laboral"
      />
      {children}
    </section>
  );
}
