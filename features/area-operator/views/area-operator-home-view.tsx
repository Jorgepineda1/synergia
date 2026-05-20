"use client";

import Link from "next/link";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import { Panel } from "@/components/ui/panel";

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
      className="surface-card block h-full rounded-3xl border p-4 transition hover:border-brand-primary/35 hover:shadow-lg sm:p-5"
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">
            {title}
          </p>
          <p className="mt-3 text-4xl font-bold text-brand-primary">{value}</p>
        </div>
        <p className="mt-4 text-sm text-brand-gray">{subtitle}</p>
      </div>
    </Link>
  );
}

export function AreaOperatorHomeView() {
  const {
    employees,
    requests,
    onboarding,
    dashboardData
  } = useAreaOperatorModuleContext();

  const statsData = [
    {
      title: "Empleados",
      value: employees.length,
      subtitle: "Empleados en tu área",
      href: "/area-operator/empleados"
    },
    {
      title: "Solicitudes",
      value: requests.length,
      subtitle: "Solicitudes del área",
      href: "/area-operator/solicitudes"
    },
    {
      title: "Onboarding",
      value: onboarding.filter(o => o.estado === "en_proceso").length,
      subtitle: "Procesos en curso",
      href: "/area-operator/onboarding"
    },
    {
      title: "Entregadas",
      value: dashboardData?.solicitudesEntregadas ?? 0,
      subtitle: "Solicitudes entregadas",
      href: "/area-operator/solicitudes"
    }
  ];

  return (
    <section className="grid gap-6">
      {/* Welcome Section */}
      <Panel
        title="Bienvenido a tu Dashboard"
        right={<span className="text-xs font-medium text-brand-primary">Hoy</span>}
      >
        <p className="text-sm text-brand-gray">
          Gestiona eficientemente a tus empleados, solicitudes y procesos de onboarding desde este panel centralizado.
        </p>
      </Panel>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            subtitle={stat.subtitle}
            href={stat.href}
          />
        ))}
      </div>

      {/* Recent Activity */}
      <Panel title="Actividad Reciente">
        <div className="space-y-3">
          {requests.slice(0, 5).length > 0 ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent">
                Últimas Solicitudes
              </p>
              {requests.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  className="flex justify-between items-start p-3 bg-brand-primary/5 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{req.codigo}</p>
                    <p className="text-xs text-brand-gray mt-1">
                      {new Date(req.fecha_creacion).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded capitalize ${
                    req.estado === "pendiente" ? "bg-yellow-100 text-yellow-700" :
                    req.estado === "entregado" ? "bg-green-100 text-green-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {req.estado}
                  </span>
                </div>
              ))}
            </>
          ) : (
            <p className="text-sm text-brand-gray italic">No hay solicitudes recientes</p>
          )}
        </div>
      </Panel>

    </section>
  );
}
