"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import { defaultPermissionCatalogForm, defaultRoleCatalogForm, roleCatalogSections } from "@/features/admin/roles/constants";
import { PermissionFormModal } from "@/features/admin/roles/permission-form-modal";
import { RoleFormModal } from "@/features/admin/roles/role-form-modal";
import { RoleSectionSelector } from "@/features/admin/roles/section-selector";
import type {
  PermissionCatalogFormValues,
  PermissionModalState,
  RoleCatalogSection,
  RoleModalState,
} from "@/features/admin/roles/types";
import { permissionsFiltersConfig, permissionsSearchConfig } from "@/lib/table-configs/admin/permissions-table";
import { rolesFiltersConfig, rolesSearchConfig } from "@/lib/table-configs/admin/roles-table";
import type { Permission } from "@/lib/types/permission";
import type { Role } from "@/lib/types/role";
import { useFeedback } from "@/providers/feedback-provider";

export function AdminRolesView() {
  const feedback = useFeedback();
  const {
    canCreatePermissions,
    canCreateRoles,
    canUpdatePermissions,
    createPermissionCatalog,
    dataLoading,
    handleCreateRole,
    permissions,
    roleForm,
    roles,
    setRoleForm,
    togglePermissionState,
    updatePermissionCatalog,
    updateRoleCatalog
  } = useAdminModuleContext();
  const [activeSection, setActiveSection] = useState<RoleCatalogSection>("roles");
  const [roleModal, setRoleModal] = useState<RoleModalState | null>(null);
  const [permissionModal, setPermissionModal] = useState<PermissionModalState | null>(null);
  const [permissionForm, setPermissionForm] = useState<PermissionCatalogFormValues>(
    defaultPermissionCatalogForm
  );

  const counts = useMemo(
    () => ({
      roles: roles.length,
      permisos: permissions.length
    }),
    [permissions.length, roles.length]
  );

  const roleColumns = useMemo<DataTableColumn<Role>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        hideOnMobile: true,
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
        id: "acciones",
        header: "Acciones",
        className: "text-right",
        cell: (role) => (
          <div className="flex justify-end">
            <Link
              href={`/admin/roles/${role.id}`}
              className="inline-flex rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:border-black/15 hover:bg-black/5"
            >
              Ver detalle
            </Link>
          </div>
        )
      }
    ],
    []
  );

  const permissionColumns = useMemo<DataTableColumn<Permission>[]>(
    () => [
      {
        id: "nombre",
        header: "Permiso",
        cell: (permission) => (
          <span className="font-semibold text-ink">{permission.name}</span>
        )
      },
      {
        id: "descripcion",
        header: "Descripcion",
        cell: (permission) => permission.description || "Sin descripcion"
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
        id: "acciones",
        header: "Acciones",
        className: "text-right",
        cell: (permission) => (
          <div className="flex justify-end gap-2">
            {canUpdatePermissions ? (
              <button
                type="button"
                onClick={() => {
                  setPermissionForm({
                    name: permission.name,
                    description: permission.description ?? ""
                  });
                  setPermissionModal({ mode: "edit", permissionId: permission.id });
                }}
                className="rounded-xl border border-brand-primary/20 bg-white px-3 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/6"
              >
                Editar
              </button>
            ) : null}
            {canUpdatePermissions ? (
              <button
                type="button"
                onClick={async () => {
                  const confirmed = await feedback.confirm({
                    variant: permission.state ? "danger" : "primary",
                    title: permission.state ? "Desactivar permiso" : "Activar permiso",
                    description: `Se ${permission.state ? "desactivara" : "activara"} el permiso ${permission.name}.`,
                    confirmLabel: permission.state ? "Desactivar" : "Activar"
                  });

                  if (!confirmed) return;

                  await togglePermissionState(permission.id);
                }}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  permission.state
                    ? "border border-danger/20 bg-white text-danger hover:border-danger/30 hover:bg-danger/6"
                    : "border border-emerald-200 bg-white text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
                }`}
              >
                {permission.state ? "Desactivar" : "Activar"}
              </button>
            ) : null}
          </div>
        )
      }
    ],
    [canUpdatePermissions, feedback, togglePermissionState]
  );

  async function handlePermissionModalSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!permissionModal) return;

    if (permissionModal.mode === "create") {
      const success = await createPermissionCatalog(permissionForm);
      if (!success) return;
      setPermissionModal(null);
      setPermissionForm(defaultPermissionCatalogForm);
      return;
    }

    const success = await updatePermissionCatalog(
      permissionModal.permissionId,
      permissionForm
    );
    if (!success) return;

    setPermissionModal(null);
    setPermissionForm(defaultPermissionCatalogForm);
  }

  async function handleRoleModalSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!roleModal || roleModal.mode !== "create") return;

    await handleCreateRole(event);
    setRoleModal(null);
  }

  return (
    <section className="grid gap-6">
      <RoleSectionSelector
        sections={roleCatalogSections}
        activeSection={activeSection}
        onChange={setActiveSection}
        counts={counts}
      />

      {activeSection === "roles" ? (
        <Panel
          title="Catalogo de roles"
          right={
            <div className="flex items-center gap-3">
              <PillBadge label={`${roles.length} roles disponibles`} />
              {canCreateRoles ? (
                <button
                  type="button"
                  onClick={() => {
                    setRoleForm(defaultRoleCatalogForm);
                    setRoleModal({ mode: "create" });
                  }}
                  className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50]"
                >
                  Nuevo rol
                </button>
              ) : null}
            </div>
          }
        >
          <DataTable
            loading={dataLoading}
            columns={roleColumns}
            rows={roles}
            rowKey={(role) => role.id}
            search={rolesSearchConfig}
            filters={rolesFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay roles para los filtros seleccionados."
          />
        </Panel>
      ) : null}

      {activeSection === "permisos" ? (
        <Panel
          title="Catalogo de permisos"
          right={
            <div className="flex items-center gap-3">
              <PillBadge label={`${permissions.length} permisos disponibles`} />
              {canCreatePermissions ? (
                <button
                  type="button"
                  onClick={() => {
                    setPermissionForm(defaultPermissionCatalogForm);
                    setPermissionModal({ mode: "create" });
                  }}
                  className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50]"
                >
                  Nuevo permiso
                </button>
              ) : null}
            </div>
          }
        >
          <DataTable
            loading={dataLoading}
            columns={permissionColumns}
            rows={permissions}
            rowKey={(permission) => permission.id}
            search={permissionsSearchConfig}
            filters={permissionsFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay permisos para los filtros seleccionados."
          />
        </Panel>
      ) : null}

      {roleModal ? (
        <RoleFormModal
          form={roleForm}
          title="Crear rol"
          submitLabel="Crear rol"
          onChange={setRoleForm}
          onClose={() => {
            setRoleModal(null);
            setRoleForm(defaultRoleCatalogForm);
          }}
          onSubmit={handleRoleModalSubmit}
        />
      ) : null}

      {permissionModal ? (
        <PermissionFormModal
          form={permissionForm}
          title={permissionModal.mode === "create" ? "Crear permiso" : "Editar permiso"}
          submitLabel={
            permissionModal.mode === "create" ? "Crear permiso" : "Guardar cambios"
          }
          onChange={setPermissionForm}
          onClose={() => {
            setPermissionModal(null);
            setPermissionForm(defaultPermissionCatalogForm);
          }}
          onSubmit={handlePermissionModalSubmit}
        />
      ) : null}
    </section>
  );
}
