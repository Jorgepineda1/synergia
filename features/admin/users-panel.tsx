"use client";

import type { FormEvent } from "react";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Field } from "@/components/ui/field";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { usersFiltersConfig, usersSearchConfig } from "@/lib/table-configs/admin/users-table";
import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { Gerencia, UserRead } from "@/lib/types/user";

const userColumns: DataTableColumn<UserRead>[] = [
  {
    id: "usuario",
    header: "Usuario",
    cell: (user) => (
      <div>
        <p className="font-semibold text-ink">{user.username}</p>
        <p className="text-xs text-brand-gray">{user.full_name ?? "Sin nombre"}</p>
      </div>
    )
  },
  {
    id: "email",
    header: "Email",
    cell: (user) => user.email
  },
  {
    id: "rol",
    header: "Rol",
    cell: (user) => (
      <span className="rounded-full bg-brand-primary/10 px-2.5 py-1 text-xs font-semibold text-brand-primary">
        {user.role?.name ?? "Sin rol"}
      </span>
    )
  },
  {
    id: "estructura",
    header: "Estructura",
    cell: (user) => (
      <div className="text-sm text-brand-gray">
        <p>{user.cargo?.area.gerencia.name ?? "Sin gerencia"}</p>
        <p>{user.cargo?.area.name ?? "Sin área"}</p>
        <p className="font-medium text-ink">{user.cargo?.name ?? "Sin cargo"}</p>
      </div>
    )
  },
  {
    id: "estado",
    header: "Estado",
    cell: (user) => (
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
          user.state && user.is_active
            ? "bg-emerald-50 text-emerald-700"
            : "bg-rose-50 text-rose-700"
        }`}
      >
        {user.state && user.is_active ? "Activo" : "Inactivo"}
      </span>
    )
  }
];

export function UsersPanel({
  users,
  roles,
  gerencias,
  availableCargos,
  canManageUsers,
  loading,
  userForm,
  setUserForm,
  onCreateUser,
  onSelectRole,
  onSelectGerencia
}: {
  users: UserRead[];
  roles: Role[];
  gerencias: Gerencia[];
  availableCargos: Cargo[];
  canManageUsers: boolean;
  loading: boolean;
  userForm: {
    username: string;
    email: string;
    fullName: string;
    password: string;
    isActive: boolean;
    gerenciaName: string;
    roleId: number | null;
    cargoId: string;
  };
  setUserForm: React.Dispatch<
    React.SetStateAction<{
      username: string;
      email: string;
      fullName: string;
      password: string;
      isActive: boolean;
      gerenciaName: string;
      roleId: number | null;
      cargoId: string;
    }>
  >;
  onCreateUser: (event: FormEvent<HTMLFormElement>) => void;
  onSelectRole: (roleId: number) => void;
  onSelectGerencia: (gerenciaName: string) => void;
}) {
  return (
    <Panel title="Usuarios" right={<PillBadge label={`${users.length} registros`} />}>
      <DataTable
        columns={userColumns}
        rows={users}
        rowKey={(user) => user.id}
        search={usersSearchConfig}
        filters={usersFiltersConfig}
        initialPageSize={5}
        emptyMessage="No hay usuarios para los filtros seleccionados."
      />

      {canManageUsers ? (
        <form
          onSubmit={onCreateUser}
          className="mt-6 grid gap-3 rounded-2xl border border-brand-primary/10 bg-brand-primary/[0.03] p-4"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-gray">
              Crear usuario
            </h3>
            <p className="text-xs text-brand-gray">
              Cada usuario solo puede tener un rol y un cargo.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Username"
              value={userForm.username}
              onChange={(value) =>
                setUserForm((previous) => ({ ...previous, username: value }))
              }
            />
            <Field
              label="Email"
              type="email"
              value={userForm.email}
              onChange={(value) =>
                setUserForm((previous) => ({ ...previous, email: value }))
              }
            />
          </div>

          <Field
            label="Nombre completo"
            value={userForm.fullName}
            required={false}
            onChange={(value) =>
              setUserForm((previous) => ({ ...previous, fullName: value }))
            }
          />

          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Contrasena"
              type="password"
              value={userForm.password}
              onChange={(value) =>
                setUserForm((previous) => ({ ...previous, password: value }))
              }
              minLength={6}
            />

            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Rol asignado</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                value={userForm.roleId ?? ""}
                onChange={(event) => onSelectRole(Number(event.target.value))}
                required
              >
                <option value="">Selecciona un rol</option>
                {roles.map((role) => (
                  <option key={`role-${role.id}`} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Gerencia</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                value={userForm.gerenciaName}
                onChange={(event) => onSelectGerencia(event.target.value)}
                required
              >
                <option value="">Selecciona una gerencia</option>
                {gerencias
                  .filter((gerencia) => gerencia.state)
                  .map((gerencia) => (
                    <option key={`gerencia-${gerencia.id}`} value={gerencia.name}>
                      {gerencia.name}
                    </option>
                  ))}
              </select>
            </label>

            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Cargo</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                value={userForm.cargoId}
                onChange={(event) =>
                  setUserForm((previous) => ({
                    ...previous,
                    cargoId: event.target.value
                  }))
                }
                required
                disabled={!userForm.gerenciaName}
              >
                <option value="">
                  {userForm.gerenciaName
                    ? "Selecciona un cargo"
                    : "Primero selecciona una gerencia"}
                </option>
                {availableCargos.map((cargo) => (
                  <option key={`cargo-${cargo.id}`} value={cargo.id}>
                    {cargo.name} · {cargo.area.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="inline-flex h-[42px] items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-sm">
            <input
              type="checkbox"
              checked={userForm.isActive}
              onChange={(event) =>
                setUserForm((previous) => ({
                  ...previous,
                  isActive: event.target.checked
                }))
              }
            />
            Activo
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Crear usuario
            </button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}
