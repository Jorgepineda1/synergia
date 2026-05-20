"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { DOCUMENT_TYPE_OPTIONS } from "@/lib/types/employee";
import type { UsersPanelProps } from "@/features/admin/users/types";

type CreateUserFormProps = Pick<
  UsersPanelProps,
  | "availableCargos"
  | "cargos"
  | "employees"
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
  cargos,
  employees,
  gerencias,
  loading,
  onCreateUser,
  onSelectGerencia,
  onSelectRole,
  roles,
  setUserForm,
  userForm
}: CreateUserFormProps) {
  const selectedRole = roles.find((role) => role.id === userForm.roleId) ?? null;
  const isRootRole = selectedRole?.name === "ROOT";
  const shouldShowEmploymentMode = Boolean(userForm.roleId && !isRootRole);
  const isExistingEmployeeMode = userForm.employmentMode === "existing";
  const availableManagers = employees
    .slice()
    .sort((left, right) => left.nombre.localeCompare(right.nombre));
  const selectedCargo = cargos.find(
    (cargo) => String(cargo.id) === userForm.cargoId
  );
  const selectedAreaHasOperator = Boolean(
    selectedRole?.name === "OPERADOR_AREA" &&
      selectedCargo?.area.id_responsable &&
      userForm.employmentMode === "new"
  );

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
          La cuenta del sistema puede vincularse a un empleado o crearlo en el mismo flujo.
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
            onChange={(event) =>
              onSelectRole(event.target.value ? Number(event.target.value) : null)
            }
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

      {isRootRole ? (
        <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
          Los usuarios con rol ROOT no requieren asociacion laboral, cargo ni datos
          de empleado.
        </div>
      ) : null}

      {shouldShowEmploymentMode ? (
        <div className="grid gap-4 rounded-2xl border border-brand-primary/10 bg-white p-4">
          <div className="grid gap-1">
            <p className="text-sm font-semibold text-ink">Vinculo laboral</p>
            <p className="text-xs text-brand-gray">
              Hasta que exista un listado de empleados, la asociacion se hace
              ingresando manualmente el `empleado_id`.
            </p>
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-sand/40 px-4 py-3 text-sm">
              <input
                type="radio"
                name="employment-mode"
                checked={isExistingEmployeeMode}
                onChange={() =>
                  setUserForm((previous) => ({
                    ...previous,
                    employmentMode: "existing"
                  }))
                }
                className="mt-1"
              />
              <span>
                <span className="block font-medium text-ink">
                  Asociar empleado existente
                </span>
                <span className="block text-xs text-brand-gray">
                  Envia `empleado_id` de un registro ya creado.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-sand/40 px-4 py-3 text-sm">
              <input
                type="radio"
                name="employment-mode"
                checked={!isExistingEmployeeMode}
                onChange={() =>
                  setUserForm((previous) => ({
                    ...previous,
                    employmentMode: "new"
                  }))
                }
                className="mt-1"
              />
              <span>
                <span className="block font-medium text-ink">Crear empleado nuevo</span>
                <span className="block text-xs text-brand-gray">
                  Envia cargo y documento para que el backend cree el empleado.
                </span>
              </span>
            </label>
          </div>

          {isExistingEmployeeMode ? (
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-black/70">Empleado existente</span>
              <select
                className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                value={userForm.empleadoId}
                onChange={(event) =>
                  setUserForm((previous) => ({
                    ...previous,
                    empleadoId: event.target.value
                  }))
                }
                required
              >
                <option value="">Selecciona un empleado</option>
                {employees.map((employee) => (
                  <option key={`employee-link-${employee.id}`} value={employee.id}>
                    {employee.nombre} · {employee.numero_documento}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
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

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-black/70">Tipo de documento</span>
                  <select
                    className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                    value={userForm.tipoDocumento}
                    onChange={(event) =>
                      setUserForm((previous) => ({
                        ...previous,
                        tipoDocumento: event.target.value as import("@/lib/types/employee").DocumentType
                      }))
                    }
                  >
                    {DOCUMENT_TYPE_OPTIONS.map((documentType) => (
                      <option key={documentType.value} value={documentType.value}>
                        {documentType.label}
                      </option>
                    ))}
                  </select>
                </label>
                <Field
                  label="Numero de documento"
                  value={userForm.numeroDocumento}
                  onChange={(value) =>
                    setUserForm((previous) => ({
                      ...previous,
                      numeroDocumento: value
                    }))
                  }
                />
              </div>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-black/70">Jefe</span>
                <select
                  className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-brand-primary"
                  value={userForm.jefeId}
                  onChange={(event) =>
                    setUserForm((previous) => ({
                      ...previous,
                      jefeId: event.target.value
                    }))
                  }
                >
                  <option value="">Sin jefe asignado</option>
                  {availableManagers.map((employee) => (
                    <option key={`employee-manager-${employee.id}`} value={employee.id}>
                      {employee.nombre} · {employee.cargo.name}
                    </option>
                  ))}
                </select>
              </label>

              {selectedCargo ? (
                <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
                  El empleado quedará en{" "}
                  <span className="font-semibold text-ink">
                    {selectedCargo.area.gerencia.name} / {selectedCargo.area.name} /{" "}
                    {selectedCargo.name}
                  </span>
                  .
                </div>
              ) : null}

              {selectedAreaHasOperator ? (
                <div className="rounded-2xl border border-danger/25 bg-danger/5 p-4 text-sm text-danger">
                  Esta area ya tiene un operador asignado. Solo puede existir un
                  usuario activo con rol OPERADOR_AREA por area; el backend rechazara
                  la creacion si intentas asignar otro.
                </div>
              ) : null}
            </>
          )}
        </div>
      ) : null}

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
