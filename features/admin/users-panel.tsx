"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function UsersPanel({
  users,
  roles,
  isRoot,
  loading,
  userForm,
  setUserForm,
  onCreateUser,
  onToggleRole
}: {
  users: UserRead[];
  roles: Role[];
  isRoot: boolean;
  loading: boolean;
  userForm: {
    username: string;
    email: string;
    fullName: string;
    password: string;
    isActive: boolean;
    roleIds: number[];
  };
  setUserForm: React.Dispatch<
    React.SetStateAction<{
      username: string;
      email: string;
      fullName: string;
      password: string;
      isActive: boolean;
      roleIds: number[];
    }>
  >;
  onCreateUser: (event: FormEvent<HTMLFormElement>) => void;
  onToggleRole: (roleId: number) => void;
}) {
  return (
    <Panel title="Usuarios" right={<PillBadge label={`${users.length} registros`} />}>
      <div className="max-h-[28rem] overflow-auto rounded-2xl border border-black/5">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-black/10 text-black/60">
              <th className="px-3 py-2 font-medium">Usuario</th>
              <th className="px-3 py-2 font-medium">Email</th>
              <th className="px-3 py-2 font-medium">Roles</th>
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
                    {user.roles.map((role) => (
                      <span
                        key={`${user.id}-${role.id}`}
                        className="rounded-full bg-brand.accent/10 px-2 py-0.5 text-xs font-semibold text-brand.primary"
                      >
                        {role.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2">
                  <span
                    className={
                      user.is_active
                        ? "rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700"
                        : "rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-600"
                    }
                  >
                    {user.is_active ? "Activo" : "Inactivo"}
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
          <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <Field
              label="Contrasena"
              type="password"
              value={userForm.password}
              onChange={(value) =>
                setUserForm((prev) => ({ ...prev, password: value }))
              }
              minLength={6}
            />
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
            <p className="text-sm font-medium">Roles asignados</p>
            <div className="grid gap-2 md:grid-cols-2">
              {roles.map((role) => (
                <label
                  key={`role-${role.id}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 text-sm hover:border-brand.primary/25"
                >
                  <input
                    type="checkbox"
                    checked={userForm.roleIds.includes(role.id)}
                    onChange={() => onToggleRole(role.id)}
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
