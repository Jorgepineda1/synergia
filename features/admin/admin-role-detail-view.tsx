"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import {
  useAdminModuleContext,
  type AdminPermission
} from "@/features/admin/admin-module-provider";
import {
  permissionsFiltersConfig,
  permissionsSearchConfig
} from "@/lib/table-configs/admin/permissions-table";

const permissionColumns = (
  roleId: number,
  canManage: boolean,
  onDeactivate: (roleId: number, permissionId: string) => void
): DataTableColumn<AdminPermission>[] => [
  {
    id: "permiso",
    header: "Permiso",
    cell: (permission) => <span className="font-semibold text-ink">{permission.name}</span>
  },
  {
    id: "descripcion",
    header: "Descripcion",
    cell: (permission) => permission.description
  },
  {
    id: "estado",
    header: "Estado",
    cell: (permission) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          permission.state
            ? "bg-emerald-50 text-emerald-700"
            : "bg-rose-50 text-rose-700"
        }`}
      >
        {permission.state ? "Activo" : "Inactivo"}
      </span>
    )
  },
  {
    id: "accion",
    header: "Accion",
    className: "text-right",
    cell: (permission) =>
      canManage ? (
        <button
          type="button"
          onClick={() => onDeactivate(roleId, permission.id)}
          disabled={!permission.state}
          className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
        >
          Desactivar
        </button>
      ) : (
        <span className="text-xs text-brand.gray">Solo lectura</span>
      )
  }
];

export function AdminRoleDetailView({ roleId }: { roleId: number }) {
  const {
    addPermissionToRole,
    canManage,
    deactivatePermission,
    deactivateRole,
    getPermissionsByRoleId,
    getRoleById
  } = useAdminModuleContext();
  const [permissionForm, setPermissionForm] = useState({
    name: "",
    description: ""
  });

  const role = getRoleById(roleId);
  const permissions = useMemo(
    () => getPermissionsByRoleId(roleId),
    [getPermissionsByRoleId, roleId]
  );

  if (!role) {
    return (
      <Panel title="Rol no encontrado">
        <p className="text-sm text-brand.gray">
          El rol solicitado no existe o todavia no fue cargado.
        </p>
        <div className="mt-4">
          <Link
            href="/admin/roles"
            className="inline-flex rounded-xl border border-brand.primary/20 px-3 py-2 text-sm font-semibold text-brand.primary transition hover:bg-brand.primary/5"
          >
            Volver a roles
          </Link>
        </div>
      </Panel>
    );
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Panel
        title={role.name}
        right={<PillBadge label={role.state ? "Rol activo" : "Rol inactivo"} />}
      >
        <p className="text-sm text-brand.gray">
          {role.description ?? "Este rol aun no tiene descripcion registrada."}
        </p>

        <div className="mt-5 grid gap-3 text-sm">
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand.gray">
              Identificador
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink">#{role.id}</p>
          </div>
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand.gray">
              Permisos asociados
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink">{permissions.length}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/admin/roles"
            className="rounded-xl border border-black/10 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-black/5"
          >
            Volver al listado
          </Link>
          {canManage ? (
            <button
              type="button"
              onClick={() => deactivateRole(role.id)}
              disabled={!role.state}
              className="rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Desactivar rol
            </button>
          ) : null}
        </div>
      </Panel>

      <Panel
        title="Detalle y permisos"
        right={<PillBadge label={`${permissions.length} permisos`} />}
      >
        <DataTable
          columns={permissionColumns(role.id, canManage, deactivatePermission)}
          rows={permissions}
          rowKey={(permission) => permission.id}
          search={permissionsSearchConfig}
          filters={permissionsFiltersConfig}
          initialPageSize={5}
          emptyMessage="No hay permisos para los filtros seleccionados."
        />

        {canManage ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              addPermissionToRole(role.id, permissionForm);
              setPermissionForm({ name: "", description: "" });
            }}
            className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand.gray">
                Crear permiso
              </h3>
              <p className="text-xs text-brand.gray">
                Esta accion prepara la UI mientras se conecta el endpoint final.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
              <input
                placeholder="Ej. users.write"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand.primary"
                value={permissionForm.name}
                onChange={(event) =>
                  setPermissionForm((previous) => ({
                    ...previous,
                    name: event.target.value
                  }))
                }
                required
              />
              <input
                placeholder="Descripcion del permiso"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand.primary"
                value={permissionForm.description}
                onChange={(event) =>
                  setPermissionForm((previous) => ({
                    ...previous,
                    description: event.target.value
                  }))
                }
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
              >
                Agregar permiso
              </button>
            </div>
          </form>
        ) : null}
      </Panel>
    </section>
  );
}
