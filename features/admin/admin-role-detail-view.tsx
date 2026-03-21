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
import { defaultRoleCatalogForm } from "@/features/admin/roles/constants";
import { RoleFormModal } from "@/features/admin/roles/role-form-modal";
import {
  permissionsFiltersConfig,
  permissionsSearchConfig
} from "@/lib/table-configs/admin/permissions-table";
import type { RoleCatalogFormValues } from "@/features/admin/roles/types";
import { useFeedback } from "@/providers/feedback-provider";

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
          className="rounded-xl border border-danger/20 bg-white px-3 py-2 text-sm font-semibold text-danger transition hover:border-danger/30 hover:bg-danger/6 disabled:opacity-50"
        >
          Quitar del rol
        </button>
      ) : (
        <span className="text-xs text-brand-gray">Solo lectura</span>
      )
  }
];

export function AdminRoleDetailView({ roleId }: { roleId: number }) {
  const feedback = useFeedback();
  const {
    canManageRoles,
    createPermissionForRole,
    getPermissionsByRoleId,
    getRoleById,
    getUnassignedPermissionsByRoleId,
    permissionsLoaded,
    session,
    toggleRoleState,
    updateRoleCatalog,
    unassignPermissionFromRole
  } = useAdminModuleContext();
  const [permissionForm, setPermissionForm] = useState({
    name: "",
    description: "",
    selectedPermissionId: null as number | null
  });
  const [roleEditOpen, setRoleEditOpen] = useState(false);
  const [roleEditForm, setRoleEditForm] = useState<RoleCatalogFormValues>(
    defaultRoleCatalogForm
  );
  const role = getRoleById(roleId);
  const permissions = useMemo(
    () => getPermissionsByRoleId(roleId),
    [getPermissionsByRoleId, roleId]
  );
  const unassignedPermissions = useMemo(
    () => getUnassignedPermissionsByRoleId(roleId),
    [getUnassignedPermissionsByRoleId, roleId]
  );
  async function handleUnassignPermission(roleIdToUpdate: number, permissionId: number) {
    const permission = permissions.find((item) => item.id === permissionId);

    const confirmed = await feedback.confirm({
      variant: "danger",
      title: "Retirar permiso del rol",
      description: `Se retirara ${permission?.name ?? "el permiso seleccionado"} de este rol.`,
      confirmLabel: "Retirar permiso"
    });

    if (!confirmed) return false;

    return unassignPermissionFromRole(roleIdToUpdate, permissionId);
  }

  async function handleRoleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!role) return;

    const success = await updateRoleCatalog(role.id, roleEditForm);
    if (!success) return;

    setRoleEditOpen(false);
  }

  if (!role) {
    return (
      <Panel title="Rol no encontrado">
        <p className="text-sm text-brand-gray">
          El rol solicitado no existe o todavia no fue cargado.
        </p>
        <div className="mt-4">
          <Link
            href="/admin/roles"
            className="inline-flex rounded-xl border border-brand-primary/20 bg-white px-3 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/6"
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
            className="rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-black/15 hover:bg-black/5"
          >
            Volver al listado
          </Link>
          {canManageRoles ? (
            <button
              type="button"
              onClick={() => {
                setRoleEditForm({
                  name: role.name,
                  description: role.description ?? ""
                });
                setRoleEditOpen(true);
              }}
              className="rounded-xl border border-brand-primary/20 bg-white px-4 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/6"
            >
              Editar rol
            </button>
          ) : null}
          {canManageRoles ? (
            <button
              type="button"
              onClick={async () => {
                const confirmed = await feedback.confirm({
                  variant: role.state ? "danger" : "primary",
                  title: role.state ? "Desactivar rol" : "Activar rol",
                  description: `Se ${role.state ? "desactivara" : "activara"} el rol ${role.name}.`,
                  confirmLabel: role.state ? "Desactivar" : "Activar"
                });

                if (!confirmed) return;

                await toggleRoleState(role.id);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${
                role.state
                  ? "bg-danger transition hover:bg-[#b33b3b]"
                  : "bg-gradient-to-r from-brand-primary to-brand-accent transition hover:from-[#123f63] hover:to-[#1a8a50]"
              }`}
            >
              {role.state ? "Desactivar rol" : "Activar rol"}
            </button>
          ) : null}
        </div>
      </Panel>

      {roleEditOpen ? (
        <RoleFormModal
          form={roleEditForm}
          title="Editar rol"
          submitLabel="Guardar cambios"
          onChange={setRoleEditForm}
          onClose={() => {
            setRoleEditOpen(false);
            setRoleEditForm(defaultRoleCatalogForm);
          }}
          onSubmit={handleRoleEditSubmit}
        />
      ) : null}

      <Panel
        title="Detalle y permisos"
        right={<PillBadge label={`${permissions.length} permisos`} />}
      >
        <DataTable
          columns={permissionColumns(
            canManageRoles,
            role.id,
            handleUnassignPermission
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
                Asignar permiso existente
              </h3>
              <p className="text-xs text-brand-gray">
                El catalogo de permisos se administra desde la seccion Permisos.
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
                <option value="">Selecciona un permiso</option>
                {unassignedPermissions.map((permission) => (
                  <option key={`permission-${permission.id}`} value={permission.id}>
                    {permission.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
              Si necesitas crear o editar permisos, hazlo desde el catalogo de permisos.
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!permissionForm.selectedPermissionId}
                className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:opacity-50"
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
