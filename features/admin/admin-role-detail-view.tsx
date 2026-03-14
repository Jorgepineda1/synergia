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
  canManageRoles: boolean,
  roleId: number,
  onUnassign: (roleId: number, permissionId: number) => Promise<boolean>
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
      canManageRoles ? (
        <button
          type="button"
          onClick={() => void onUnassign(roleId, permission.id)}
          className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
        >
          Quitar del rol
        </button>
      ) : (
        <span className="text-xs text-brand-gray">Solo lectura</span>
      )
  }
];

export function AdminRoleDetailView({ roleId }: { roleId: number }) {
  const {
    canManageRoles,
    createPermissionForRole,
    deactivateRole,
    getPermissionsByRoleId,
    getRoleById,
    getUnassignedPermissionsByRoleId,
    permissionsLoaded,
    session,
    unassignPermissionFromRole
  } = useAdminModuleContext();
  const [permissionForm, setPermissionForm] = useState({
    name: "",
    description: "",
    selectedPermissionId: null as number | null
  });
  const role = getRoleById(roleId);
  const permissions = useMemo(
    () => getPermissionsByRoleId(roleId),
    [getPermissionsByRoleId, roleId]
  );
  const unassignedPermissions = useMemo(
    () => getUnassignedPermissionsByRoleId(roleId),
    [getUnassignedPermissionsByRoleId, roleId]
  );

  if (!role) {
    return (
      <Panel title="Rol no encontrado">
        <p className="text-sm text-brand-gray">
          El rol solicitado no existe o todavia no fue cargado.
        </p>
        <div className="mt-4">
          <Link
            href="/admin/roles"
            className="inline-flex rounded-xl border border-brand-primary/20 px-3 py-2 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary/5"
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
        <p className="text-sm text-brand-gray">
          {role.description ?? "Este rol aun no tiene descripcion registrada."}
        </p>

        <div className="mt-5 grid gap-3 text-sm">
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gray">
              Identificador
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink">#{role.id}</p>
          </div>
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gray">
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
          {canManageRoles ? (
            <button
              type="button"
              onClick={() => void deactivateRole(role.id)}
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
          columns={permissionColumns(
            canManageRoles,
            role.id,
            unassignPermissionFromRole
          )}
          rows={permissions}
          rowKey={(permission) => permission.id}
          search={permissionsSearchConfig}
          filters={permissionsFiltersConfig}
          initialPageSize={5}
          emptyMessage="No hay permisos para los filtros seleccionados."
        />

        {canManageRoles ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void createPermissionForRole(role.id, permissionForm).then((success) => {
                if (!success) return;
                setPermissionForm({
                  name: "",
                  description: "",
                  selectedPermissionId: null
                });
              });
            }}
            className="mt-6 grid gap-3 rounded-2xl border border-brand-primary/10 bg-brand-primary/[0.03] p-4"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-gray">
                Asignar o crear permiso
              </h3>
              <p className="text-xs text-brand-gray">
                Puedes asociar un permiso existente o crear uno nuevo y asignarlo.
              </p>
            </div>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Permiso existente</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                value={permissionForm.selectedPermissionId ?? ""}
                onChange={(event) =>
                  setPermissionForm((previous) => ({
                    ...previous,
                    selectedPermissionId: event.target.value
                      ? Number(event.target.value)
                      : null
                  }))
                }
              >
                <option value="">Crear uno nuevo</option>
                {unassignedPermissions.map((permission) => (
                  <option key={`permission-${permission.id}`} value={permission.id}>
                    {permission.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 md:grid-cols-[0.9fr_1.1fr]">
              <input
                placeholder="Ej. roles.read"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary"
                value={permissionForm.name}
                onChange={(event) =>
                  setPermissionForm((previous) => ({
                    ...previous,
                    name: event.target.value
                  }))
                }
                required={!permissionForm.selectedPermissionId}
                disabled={Boolean(permissionForm.selectedPermissionId)}
              />
              <input
                placeholder="Descripcion del permiso"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-brand-primary"
                value={permissionForm.description}
                onChange={(event) =>
                  setPermissionForm((previous) => ({
                    ...previous,
                    description: event.target.value
                  }))
                }
                required={!permissionForm.selectedPermissionId}
                disabled={Boolean(permissionForm.selectedPermissionId)}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white"
              >
                Guardar permiso
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 rounded-2xl border border-brand-primary/10 bg-brand-primary/[0.03] p-4 text-sm text-brand-gray">
            {!session.isRoot ? (
              "El backend expone la mutacion de permisos por rol solo para usuarios ROOT."
            ) : !permissionsLoaded ? (
              "Cargando permisos reales del rol..."
            ) : permissions.length ? (
              "Los permisos mostrados vienen del backend en modo solo lectura."
            ) : (
              "Este rol no tiene permisos asociados en la base de datos."
            )}
          </div>
        )}
      </Panel>
    </section>
  );
}
