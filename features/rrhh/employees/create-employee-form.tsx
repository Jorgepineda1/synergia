"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";
import { DOCUMENT_TYPE_OPTIONS } from "@/lib/types/employee";
import type { EmployeesPanelProps } from "@/features/rrhh/employees/types";

type CreateEmployeeFormProps = Pick<
  EmployeesPanelProps,
  | "availableCargos"
  | "employeeForm"
  | "gerencias"
  | "loading"
  | "managerOptions"
  | "onCreateEmployee"
  | "onSelectGerencia"
  | "setEmployeeForm"
> & {
  variant?: "panel" | "modal";
  heading?: string;
  description?: string;
  submitLabel?: string;
  onCancel?: () => void;
};

export function CreateEmployeeForm({
  availableCargos,
  employeeForm,
  gerencias,
  loading,
  managerOptions,
  onCreateEmployee,
  onSelectGerencia,
  setEmployeeForm,
  variant = "panel",
  heading = "Crear empleado",
  description = "Registra la persona, su documento, cargo y jefe directo opcional.",
  submitLabel = "Crear empleado",
  onCancel
}: CreateEmployeeFormProps) {
  const isModal = variant === "modal";

  return (
    <form
      onSubmit={onCreateEmployee as (event: FormEvent<HTMLFormElement>) => void}
      className={
        isModal
          ? "grid gap-4"
          : "grid gap-4 rounded-2xl border border-brand-primary/10 bg-brand-primary/[0.03] p-4"
      }
    >
      {isModal ? (
        <p className="text-sm text-brand-gray">{description}</p>
      ) : (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-gray">
              {heading}
            </h3>
            <p className="mt-1 text-xs text-brand-gray">{description}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
            <span className="material-symbols-rounded text-[22px]">badge</span>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        <Field
          label="Nombre completo"
          value={employeeForm.nombre}
          onChange={(value) =>
            setEmployeeForm((previous) => ({ ...previous, nombre: value }))
          }
        />
        <Field
          label="Email laboral"
          type="email"
          value={employeeForm.email}
          onChange={(value) =>
            setEmployeeForm((previous) => ({ ...previous, email: value }))
          }
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-black/70">Tipo de documento</span>
          <select
            className="h-[52px] w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-brand-primary"
            value={employeeForm.tipoDocumento}
            onChange={(event) =>
              setEmployeeForm((previous) => ({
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
          value={employeeForm.numeroDocumento}
          onChange={(value) =>
            setEmployeeForm((previous) => ({
              ...previous,
              numeroDocumento: value
            }))
          }
        />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-black/70">Gerencia</span>
          <select
            className="h-[52px] w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-brand-primary"
            value={employeeForm.gerenciaName}
            onChange={(event) => onSelectGerencia(event.target.value)}
            required
          >
            <option value="">Selecciona una gerencia</option>
            {gerencias
              .filter((gerencia) => gerencia.state)
              .map((gerencia) => (
                <option key={`employee-gerencia-${gerencia.id}`} value={gerencia.name}>
                  {gerencia.name}
                </option>
              ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-black/70">Cargo</span>
          <select
            className="h-[52px] w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-brand-primary"
            value={employeeForm.cargoId}
            onChange={(event) =>
              setEmployeeForm((previous) => ({
                ...previous,
                cargoId: event.target.value
              }))
            }
            required
            disabled={!employeeForm.gerenciaName}
          >
            <option value="">
              {employeeForm.gerenciaName
                ? "Selecciona un cargo"
                : "Primero selecciona una gerencia"}
            </option>
            {availableCargos.map((cargo) => (
              <option key={`employee-cargo-${cargo.id}`} value={cargo.id}>
                {cargo.name} · {cargo.area.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="grid gap-1 text-sm">
        <span className="font-medium text-black/70">Jefe directo</span>
        <select
          className="h-[52px] w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-brand-primary"
          value={employeeForm.jefeId}
          onChange={(event) =>
            setEmployeeForm((previous) => ({
              ...previous,
              jefeId: event.target.value
            }))
          }
        >
          <option value="">Sin jefe asignado</option>
          {managerOptions.map((employee) => (
            <option key={`hr-manager-${employee.id}`} value={employee.id}>
              {employee.nombre} · {employee.cargo.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex justify-end gap-3">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-danger/25 hover:bg-danger/5 hover:text-danger"
          >
            Cancelar
          </button>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:opacity-60"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
