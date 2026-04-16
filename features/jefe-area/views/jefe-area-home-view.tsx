"use client";

import Link from "next/link";
import { Panel } from "@/components/ui/panel";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";

function StatCard({
  title,
  value,
  subtitle,
  href
}: {
  title: string;
  value: number;
  subtitle: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block h-full transition-shadow hover:shadow-lg"
    >
      <div className="surface-card h-full min-w-0 overflow-hidden rounded-3xl border p-4 backdrop-blur transition-colors sm:p-6">
        <div className="flex h-full flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">
              {title}
            </p>
            <p className="mt-3 text-4xl font-bold text-brand-primary">{value}</p>
          </div>
          <p className="mt-4 text-sm text-brand-gray">{subtitle}</p>
        </div>
      </div>
    </Link>
  );
}

export function JefeAreaHomeView() {
  const { subordinados, onboarding, subordinadosLoading, onboardingLoading } =
    useJefeAreaModuleContext();

  const enCurso = onboarding.filter(
    (o) => o.estado === "en_proceso" || o.estado === "registrado"
  ).length;
  const conSpecs = onboarding.filter((o) => o.especificacion_tecnica).length;

  return (
    <section className="grid gap-6">
      <Panel
        title="Seguimiento a tu equipo"
        right={
          <span className="text-xs font-medium text-brand-primary">Sinergia</span>
        }
      >
        <p className="text-sm text-brand-gray">
          Consulta el onboarding de las personas que te reportan, completa las
          especificaciones técnicas (equipo, software y tallas) para que TI y
          dotación puedan preparar el ingreso.
        </p>
      </Panel>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Mi equipo"
          value={subordinadosLoading ? 0 : subordinados.length}
          subtitle="Colaboradores con jefe inmediato asignado a ti"
          href="/jefe-area/equipo"
        />
        <StatCard
          title="Onboarding activo"
          value={onboardingLoading ? 0 : enCurso}
          subtitle="Procesos registrados o en curso"
          href="/jefe-area/onboarding"
        />
        <StatCard
          title="Con especificaciones"
          value={onboardingLoading ? 0 : conSpecs}
          subtitle="Procesos donde ya registraste requerimientos"
          href="/jefe-area/onboarding"
        />
      </div>
    </section>
  );
}
