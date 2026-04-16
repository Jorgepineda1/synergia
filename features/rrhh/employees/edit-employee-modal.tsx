"use client";

import { useEffect, type FormEvent } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";
import { CreateEmployeeForm } from "@/features/rrhh/employees/create-employee-form";
import type { EmployeesPanelProps } from "@/features/rrhh/employees/types";
import type { Employee } from "@/lib/types/employee";

type EditEmployeeModalProps = Pick<
  EmployeesPanelProps,
  | "availableCargos"
  | "employeeForm"
  | "gerencias"
  | "loading"
  | "managerOptions"
  | "onSelectGerencia"
  | "setEmployeeForm"
> & {
  moduleLabel?: string;
  title?: string;
  description?: string;
  selectedEmployee: Employee;
  onClose: () => void;
  onUpdateEmployee: (
    employeeId: number,
    event: FormEvent<HTMLFormElement>
  ) => void | Promise<void>;
};

export function EditEmployeeModal({
  availableCargos,
  employeeForm,
  gerencias,
  loading,
  moduleLabel = "RRHH",
  managerOptions,
  onClose,
  onSelectGerencia,
  description = "Actualiza la informacion basica, el cargo o el jefe directo del empleado.",
  onUpdateEmployee,
  selectedEmployee,
  setEmployeeForm,
  title = "Editar empleado"
}: EditEmployeeModalProps) {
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
              {moduleLabel}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {title}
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
          onCreateEmployee={(event) => onUpdateEmployee(selectedEmployee.id, event)}
          onSelectGerencia={onSelectGerencia}
          onCancel={onClose}
          setEmployeeForm={setEmployeeForm}
          heading="Editar empleado"
          description={description}
          submitLabel="Guardar cambios"
          variant="modal"
        />
      </div>
    </ModalSurface>
  );
}
