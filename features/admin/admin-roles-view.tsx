"use client";

import Link from "next/link";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import { rolesFiltersConfig, rolesSearchConfig } from "@/lib/table-configs/admin/roles-table";
import type { Role } from "@/lib/types/role";

const roleColumns: DataTableColumn<Role>[] = [
  {
    id: "id",
    header: "ID",
    cell: (role) => <span className="text-black/65">{role.id}</span>
  },
  {
    id: "nombre",
    header: "Nombre",
    cell: (role) => <span className="font-semibold text-ink">{role.name}</span>
  },
  {
    id: "descripcion",
    header: "Descripcion",
    cell: (role) => role.description ?? "Sin descripcion"
  },
  {
    id: "estado",
    header: "Estado",
    cell: (role) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          role.state ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
        }`}
      >
        {role.state ? "Activo" : "Inactivo"}
      </span>
    )
  },
  {
    id: "acceso",
    header: "Acceso",
    className: "text-right",
    cell: (role) => (
      <Link
        href={`/admin/roles/${role.id}`}
        className="inline-flex rounded-xl border border-brand-primary/20 px-3 py-2 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary/5"
      >
        Ver detalle
      </Link>
    )
  }
];

export function AdminRolesView() {
  const {
    canManageRoles,
    handleCreateRole,
    loading,
    roleForm,
    roles,
    setRoleForm
  } = useAdminModuleContext();

  return (
    <Panel
      title="Roles y permisos"
      right={<PillBadge label={`${roles.length} roles disponibles`} />}
    >
      <DataTable
        columns={roleColumns}
        rows={roles}
        rowKey={(role) => role.id}
        search={rolesSearchConfig}
        filters={rolesFiltersConfig}
        initialPageSize={5}
        emptyMessage="No hay roles para los filtros seleccionados."
      />

      {canManageRoles ? (
        <form
          onSubmit={handleCreateRole}
          className="mt-6 grid gap-3 rounded-2xl border border-brand-primary/10 bg-brand-primary/[0.03] p-4"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-gray">
              Agregar rol
            </h3>
            <p className="text-xs text-brand-gray">
              El nuevo rol se agrega al final de la tabla y queda listo para permisos.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
            <input
              placeholder="Nombre del rol"
              className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary"
              value={roleForm.name}
              onChange={(event) =>
                setRoleForm((previous) => ({
                  ...previous,
                  name: event.target.value
                }))
              }
              required
            />
            <input
              placeholder="Descripcion breve"
              className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary"
              value={roleForm.description}
              onChange={(event) =>
                setRoleForm((previous) => ({
                  ...previous,
                  description: event.target.value
                }))
              }
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Agregar rol
            </button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}
