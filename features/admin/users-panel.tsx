"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function UsersPanel({
  users,
  roles,
  cargos,
  isRoot,
  loading,
  userForm,
  setUserForm,
  onCreateUser,
  onSelectRole
}: {
  users: UserRead[];
  roles: Role[];
  cargos: Cargo[];
  isRoot: boolean;
  loading: boolean;
  userForm: {
    username: string;
    email: string;
    fullName: string;
    password: string;
    isActive: boolean;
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
      roleId: number | null;
      cargoId: string;
    }>
  >;
  onCreateUser: (event: FormEvent<HTMLFormElement>) => void;
  onSelectRole: (roleId: number) => void;
}) {
  return (
    <Panel title="Usuarios" right={<PillBadge label={`${users.length} registros`} />}>
      <div className="max-h-[28rem] overflow-auto rounded-2xl border border-black/5">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-black/10 text-black/60">
              <th className="px-3 py-2 font-medium">Usuario</th>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Rol</th>
              <th className="px-3 py-2 font-medium">Cargo</th>
              <th className="px-3 py-2 font-medium">Estructura</th>
              <th className="px-3 py-2 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-black/5">
                <td className="px-3 py-2">
                  <p className="font-medium">{user.username}</p>
                  <p className="text-xs text-black/60">
                    {user.full_name ?? "Sin nombre"}
                  </p>
                </td>
                <td className="px-3 py-2">{user.email}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    <span className="rounded-full bg-brand.accent/10 px-2 py-0.5 text-xs font-semibold text-brand.primary">
                      {user.role?.name ?? "Sin rol"}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2">
                  <p className="font-medium">{user.cargo?.name ?? "Sin cargo"}</p>
                </td>
                <td className="px-3 py-2 text-xs text-black/60">
                  <p>{user.cargo?.area.name ?? "Sin area"}</p>
                  <p>{user.cargo?.area.gerencia.name ?? "Sin gerencia"}</p>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={
                      user.state && user.is_active
                        ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700"
                        : !user.state
                          ? "rounded-full bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700"
                          : "rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600"
                    }
                  >
                    {user.state ? (user.is_active ? "Activo" : "Inactivo") : "Eliminado"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isRoot ? (
        <form
          onSubmit={onCreateUser}
          className="mt-5 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4"
        >
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand.gray">
            Crear usuario
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Username"
              value={userForm.username}
              onChange={(value) =>
                setUserForm((prev) => ({ ...prev, username: value }))
              }
            />
            <Field
              label="Email"
              type="email"
              value={userForm.email}
              onChange={(value) =>
                setUserForm((prev) => ({ ...prev, email: value }))
              }
            />
          </div>
          <Field
            label="Nombre completo"
            value={userForm.fullName}
            required={false}
            onChange={(value) =>
              setUserForm((prev) => ({ ...prev, fullName: value }))
            }
          />
          <div className="grid gap-3 md:grid-cols-2">
            <Field
              label="Contrasena"
              type="password"
              value={userForm.password}
              onChange={(value) =>
                setUserForm((prev) => ({ ...prev, password: value }))
              }
              minLength={6}
            />
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Cargo</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand.primary"
                value={userForm.cargoId}
                onChange={(event) =>
                  setUserForm((prev) => ({ ...prev, cargoId: event.target.value }))
                }
                required
              >
                <option value="">Selecciona un cargo</option>
                {cargos.map((cargo) => (
                  <option key={`cargo-${cargo.id}`} value={cargo.id}>
                    {cargo.name} · {cargo.area.name} · {cargo.area.gerencia.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div>
            <label className="inline-flex h-[42px] items-center gap-2 rounded-xl border border-black/10 bg-white px-3 text-sm">
              <input
                type="checkbox"
                checked={userForm.isActive}
                onChange={(event) =>
                  setUserForm((prev) => ({ ...prev, isActive: event.target.checked }))
                }
              />
              Activo
            </label>
          </div>
          <div className="grid gap-2">
            <p className="text-sm font-medium">Rol asignado</p>
            <div className="grid gap-2 md:grid-cols-2">
              {roles.map((role) => (
                <label
                  key={`role-${role.id}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm hover:border-brand.primary/25"
                >
                  <input
                    type="radio"
                    name="roleId"
                    checked={userForm.roleId === role.id}
                    onChange={() => onSelectRole(role.id)}
                  />
                  <span>{role.name}</span>
                </label>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Crear usuario
          </button>
        </form>
      ) : null}
    </Panel>
  );
}
