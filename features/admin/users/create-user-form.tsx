"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { UsersPanelProps } from "@/features/admin/users/types";

type CreateUserFormProps = Pick<
  UsersPanelProps,
  | "availableCargos"
  | "gerencias"
  | "loading"
  | "onCreateUser"
  | "onSelectGerencia"
  | "onSelectRole"
  | "roles"
  | "setUserForm"
  | "userForm"
>;

export function CreateUserForm({
  availableCargos,
  gerencias,
  loading,
  onCreateUser,
  onSelectGerencia,
  onSelectRole,
  roles,
  setUserForm,
  userForm
}: CreateUserFormProps) {
  return (
    <form
      onSubmit={onCreateUser as (event: FormEvent<HTMLFormElement>) => void}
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

      <Switch
        checked={userForm.isActive}
        onCheckedChange={(checked) =>
          setUserForm((previous) => ({
            ...previous,
            isActive: checked
          }))
        }
        label="Activo"
        className="w-full"
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:opacity-60"
        >
          Crear usuario
        </button>
      </div>
    </form>
  );
}
