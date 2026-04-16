"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { useEffect } from "react";

import { Field } from "@/components/ui/field";
import { MessageBanner } from "@/components/ui/message-banner";
import { ModalSurface } from "@/components/ui/modal-surface";
import type { Cargo } from "@/lib/types/cargo";
import { DOCUMENT_TYPE_OPTIONS, type Employee } from "@/lib/types/employee";
import type { Role } from "@/lib/types/role";
import type { Gerencia, UserRead } from "@/lib/types/user";
import type { UserEditorState } from "@/features/admin/users/types";

type EditUserFormProps = {
  selectedUser: UserRead;
  employees: Employee[];
  gerencias: Gerencia[];
  cargos: Cargo[];
  roles: Role[];
  form: UserEditorState;
  updating: boolean;
  error: string | null;
  notice: string | null;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFormChange: Dispatch<SetStateAction<UserEditorState>>;
};

export function EditUserForm({
  selectedUser,
  employees,
  gerencias,
  cargos,
  roles,
  form,
  updating,
  error,
  notice,
  onCancel,
  onSubmit,
  onFormChange
}: EditUserFormProps) {
  const selectedRole = roles.find((role) => role.id === form.roleId) ?? null;
  const isRootRole = selectedRole?.name === "ROOT";
  const showEmploymentEditor = !isRootRole;
  const isExistingEmployeeMode = form.employmentMode === "existing";
  const availableManagers = employees
    .filter((employee) => employee.id !== selectedUser.empleado_id)
    .slice()
    .sort((left, right) => left.nombre.localeCompare(right.nombre));
  const filteredCargos = form.gerenciaName
    ? cargos.filter(
        (cargo) =>
          cargo.state &&
          cargo.area.state &&
          cargo.area.gerencia.state &&
          cargo.area.gerencia.name === form.gerenciaName
      )
    : [];

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onCancel]);

  return (
    <ModalSurface className="max-w-3xl" onBackdropClick={onCancel}>
      <form onSubmit={onSubmit} className="grid gap-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">
              Editar usuario
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {selectedUser.full_name || selectedUser.username}
            </h2>
            <p className="mt-2 text-sm text-ink/78">
              {selectedUser.username} · Actualiza identidad del sistema y, si hace
              falta, su vinculacion laboral.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar modal"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-danger/20 bg-danger/5 text-danger transition hover:bg-danger/10"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>

        {error ? <MessageBanner variant="error" message={error} /> : null}
        {notice ? <MessageBanner variant="success" message={notice} /> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Nombre completo"
            value={form.fullName}
            required={false}
            onChange={(value) =>
              onFormChange((previous) => ({ ...previous, fullName: value }))
            }
          />
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(value) =>
              onFormChange((previous) => ({ ...previous, email: value }))
            }
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Nueva contraseña"
            type="password"
            required={false}
            minLength={6}
            value={form.password}
            onChange={(value) =>
              onFormChange((previous) => ({ ...previous, password: value }))
            }
          />
          <Field
            label="Confirmar contraseña"
            type="password"
            required={false}
            minLength={6}
            value={form.confirmPassword}
            onChange={(value) =>
              onFormChange((previous) => ({
                ...previous,
                confirmPassword: value
              }))
            }
          />
        </div>

        <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
          Si dejas la contraseña vacía, el sistema conservará la actual.
        </div>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-black/70">Rol asignado</span>
          <select
            className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
            value={form.roleId ?? ""}
            onChange={(event) =>
              onFormChange((previous) => ({
                ...previous,
                roleId: event.target.value ? Number(event.target.value) : null
              }))
            }
            required
          >
            <option value="">Selecciona un rol</option>
            {roles.map((role) => (
              <option key={`edit-role-${role.id}`} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>

        {isRootRole ? (
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
            Un usuario ROOT puede quedar sin empleado asociado ni cargo.
          </div>
        ) : (
          <div className="grid gap-4 rounded-2xl border border-brand-primary/10 bg-sand/20 p-4">
            <div className="grid gap-1">
              <p className="text-sm font-semibold text-ink">Vinculo laboral</p>
              <p className="text-xs text-brand-gray">
                Puedes mantener la relacion actual, asociar otro `empleado_id` o
                enviar datos para crear o actualizar la entidad laboral.
              </p>
            </div>

            <div className="grid gap-2 md:grid-cols-3">
              <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
                <input
                  type="radio"
                  name="edit-employment-mode"
                  checked={form.employmentMode === "keep"}
                  onChange={() =>
                    onFormChange((previous) => ({
                      ...previous,
                      employmentMode: "keep"
                    }))
                  }
                  className="mt-1"
                />
                <span>
                  <span className="block font-medium text-ink">Mantener actual</span>
                  <span className="block text-xs text-brand-gray">
                    No envia cambios laborales.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
                <input
                  type="radio"
                  name="edit-employment-mode"
                  checked={isExistingEmployeeMode}
                  onChange={() =>
                    onFormChange((previous) => ({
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
                    Reemplaza la asociacion con un `empleado_id`.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm">
                <input
                  type="radio"
                  name="edit-employment-mode"
                  checked={form.employmentMode === "new"}
                  onChange={() =>
                    onFormChange((previous) => ({
                      ...previous,
                      employmentMode: "new"
                    }))
                  }
                  className="mt-1"
                />
                <span>
                  <span className="block font-medium text-ink">Usar datos laborales</span>
                  <span className="block text-xs text-brand-gray">
                    Envia cargo, documento y jefe opcional.
                  </span>
                </span>
              </label>
            </div>

            {showEmploymentEditor && form.employmentMode === "existing" ? (
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-black/70">Empleado existente</span>
                <select
                  className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
                  value={form.empleadoId}
                  onChange={(event) =>
                    onFormChange((previous) => ({
                      ...previous,
                      empleadoId: event.target.value
                    }))
                  }
                  required
                >
                  <option value="">Selecciona un empleado</option>
                  {employees.map((employee) => (
                    <option key={`edit-employee-link-${employee.id}`} value={employee.id}>
                      {employee.nombre} · {employee.numero_documento}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {showEmploymentEditor && form.employmentMode === "new" ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-black/70">Gerencia</span>
                    <select
                      className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
                      value={form.gerenciaName}
                      onChange={(event) =>
                        onFormChange((previous) => ({
                          ...previous,
                          gerenciaName: event.target.value,
                          cargoId: ""
                        }))
                      }
                      required
                    >
                      <option value="">Selecciona una gerencia</option>
                      {gerencias
                        .filter((gerencia) => gerencia.state)
                        .map((gerencia) => (
                          <option
                            key={`edit-gerencia-${gerencia.id}`}
                            value={gerencia.name}
                          >
                            {gerencia.name}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-black/70">Cargo</span>
                    <select
                      className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
                      value={form.cargoId}
                      onChange={(event) =>
                        onFormChange((previous) => ({
                          ...previous,
                          cargoId: event.target.value
                        }))
                      }
                      required
                      disabled={!form.gerenciaName}
                    >
                      <option value="">
                        {form.gerenciaName
                          ? "Selecciona un cargo"
                          : "Primero selecciona una gerencia"}
                      </option>
                      {filteredCargos.map((cargo) => (
                        <option key={`edit-cargo-${cargo.id}`} value={cargo.id}>
                          {cargo.name} · {cargo.area.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span className="font-medium text-black/70">Tipo de documento</span>
                    <select
                      className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
                      value={form.tipoDocumento}
                      onChange={(event) =>
                        onFormChange((previous) => ({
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
                    value={form.numeroDocumento}
                    onChange={(value) =>
                      onFormChange((previous) => ({
                        ...previous,
                        numeroDocumento: value
                      }))
                    }
                  />
                </div>

                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-black/70">Jefe</span>
                  <select
                    className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
                    value={form.jefeId}
                    onChange={(event) =>
                      onFormChange((previous) => ({
                        ...previous,
                        jefeId: event.target.value
                      }))
                    }
                  >
                    <option value="">Sin jefe asignado</option>
                    {availableManagers.map((employee) => (
                      <option key={`edit-manager-${employee.id}`} value={employee.id}>
                        {employee.nombre} · {employee.cargo.name}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : null}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-black/10 bg-danger/5 px-4 py-2 text-sm font-semibold text-danger transition hover:border-danger/25 hover:bg-danger/10 hover:text-danger"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={updating}
            className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 hover:from-brand-primary/90 hover:to-brand-accent/90"
          >
            {updating ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </ModalSurface>
  );
}
