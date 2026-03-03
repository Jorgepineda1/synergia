"use client";

import { ModuleNav } from "@/components/layout/module-nav";
import { Panel } from "@/components/ui/panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

const adminNavItems = [
  {
    href: "/admin",
    label: "Inicio",
    description: "Sesion activa e integracion"
  },
  {
    href: "/admin/roles",
    label: "Roles y permisos",
    description: "Catalogo, detalle y permisos"
  },
  {
    href: "/admin/usuarios",
    label: "Usuarios",
    description: "Vista preparada para el modulo"
  },
  {
    href: "/admin/estructura",
    label: "Gerencias, areas y cargos",
    description: "Base del arbol organizacional"
  }
];

export function AdminModuleShell({
  children
}: {
  children: React.ReactNode;
}) {
  const { dataReady, session } = useAdminModuleContext();

  if (session.booting || !dataReady || !session.currentUser) {
    return (
      <section className="rounded-3xl border border-brand.primary/15 bg-white/90 p-8 shadow-[0_20px_80px_-40px_rgba(86,162,164,0.55)] backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand.primary">
          Modulo administrativo
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando panel...
        </h1>
      </section>
    );
  }

  if (!session.canViewAdmin) {
    return (
      <section className="grid gap-6">
        <ModuleNav
          title="Modulo administrativo"
          subtitle="Gestion centralizada del onboarding"
          items={adminNavItems}
        />
        <Panel title="Acceso restringido">
          <p className="text-sm text-brand.gray">
            Tu usuario no tiene permisos para consultar este modulo administrativo.
          </p>
        </Panel>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <ModuleNav
        title="Modulo administrativo"
        subtitle="Gestion centralizada del onboarding"
        items={adminNavItems}
      />
      {children}
    </section>
  );
}
