"use client";

import { useEffect } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";
import { CreateEmployeeForm } from "@/features/rrhh/employees/create-employee-form";
import type { EmployeesPanelProps } from "@/features/rrhh/employees/types";

type CreateEmployeeModalProps = Pick<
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
  onClose: () => void;
};

export function CreateEmployeeModal({
  availableCargos,
  employeeForm,
  gerencias,
  loading,
  managerOptions,
  onCreateEmployee,
  onClose,
  onSelectGerencia,
  setEmployeeForm
}: CreateEmployeeModalProps) {
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  return (
    <ModalSurface className="max-w-3xl" onBackdropClick={onClose}>
      <div className="grid gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">
              RRHH
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              Alta de empleado
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-danger/20 bg-danger/5 text-danger transition hover:bg-danger/10"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>

        <CreateEmployeeForm
          availableCargos={availableCargos}
          employeeForm={employeeForm}
          gerencias={gerencias}
          loading={loading}
          managerOptions={managerOptions}
          onCreateEmployee={onCreateEmployee}
          onSelectGerencia={onSelectGerencia}
          onCancel={onClose}
          setEmployeeForm={setEmployeeForm}
          submitLabel="Crear empleado"
          variant="modal"
        />
      </div>
    </ModalSurface>
  );
}
