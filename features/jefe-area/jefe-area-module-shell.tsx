"use client";

import { MessageBanner } from "@/components/ui/message-banner";
import { ModuleNav } from "@/components/layout/module-nav";
import { Panel } from "@/components/ui/panel";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";

export function JefeAreaModuleShell({ children }: { children: React.ReactNode }) {
  const { session, dataReady, error } = useJefeAreaModuleContext();

  if (session.booting || !dataReady || !session.currentUser) {
    return (
      <section className="surface-card rounded-3xl border border-brand-primary/15 p-8 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-primary">
          Jefe de Área
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando módulo...
        </h1>
      </section>
    );
  }

  if (!session.canViewJefeArea) {
    return (
      <section className="grid gap-6">
        <ModuleNav
          title="Jefe de Área"
          subtitle="Seguimiento de onboarding y especificaciones para tu equipo"
        />
        <Panel title="Acceso restringido">
          <p className="text-sm text-brand-gray">
            Este módulo solo está disponible para usuarios con rol{" "}
            <span className="font-semibold text-ink">JEFE_INMEDIATO</span>.
          </p>
        </Panel>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <ModuleNav
        title="Jefe de Área"
        subtitle="Seguimiento de onboarding y especificaciones técnicas del equipo"
      />
      {error ? (
        <MessageBanner variant="error" message={error} />
      ) : null}
      {children}
    </section>
  );
}
