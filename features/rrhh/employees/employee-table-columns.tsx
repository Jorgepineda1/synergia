"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import type { Employee } from "@/lib/types/employee";

export function createEmployeeColumns({
  canUpdateEmployees,
  canDeleteEmployees,
  onEditEmployee,
  onDeactivateEmployee
}: {
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  onEditEmployee?: (employee: Employee) => void;
  onDeactivateEmployee?: (employee: Employee) => void | Promise<void>;
}): DataTableColumn<Employee>[] {
  const columns: DataTableColumn<Employee>[] = [
    {
      id: "empleado",
      header: "Empleado",
      cell: (employee) => (
        <div>
          <p className="font-semibold text-ink">{employee.nombre}</p>
          <p className="text-xs text-brand-gray">
            {employee.tipo_documento} · {employee.numero_documento}
          </p>
        </div>
      )
    },
    {
      id: "email",
      header: "Email",
      cell: (employee) => employee.email
    },
    {
      id: "cargo",
      header: "Cargo",
      cell: (employee) => (
        <div className="text-sm text-brand-gray">
          <p>{employee.cargo.area.gerencia.name}</p>
          <p>{employee.cargo.area.name}</p>
          <p className="font-medium text-ink">{employee.cargo.name}</p>
        </div>
      )
    },
    {
      id: "jefe",
      header: "Jefe",
      cell: (employee) => (
        <div className="text-sm text-brand-gray">
          <p className="font-medium text-ink">
            {employee.jefe?.nombre ?? "Sin jefe asignado"}
          </p>
          <p>{employee.jefe?.email ?? "Sin correo de jefe"}</p>
        </div>
      )
    }
  ];

  if ((!canUpdateEmployees || !onEditEmployee) && (!canDeleteEmployees || !onDeactivateEmployee)) {
    return columns;
  }

  return [
    ...columns,
    {
      id: "acciones",
      header: "Acciones",
      className: "text-right",
      cell: (employee) => (
        <div className="flex justify-end gap-2">
          {canUpdateEmployees && onEditEmployee ? (
            <button
              type="button"
              onClick={() => onEditEmployee(employee)}
              className="rounded-xl border border-brand-primary/20 bg-white px-3 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/6"
            >
              Editar
            </button>
          ) : null}
          {canDeleteEmployees && onDeactivateEmployee ? (
            <button
              type="button"
              onClick={() => void onDeactivateEmployee(employee)}
              className="rounded-xl border border-danger/20 bg-white px-3 py-2 text-sm font-semibold text-danger transition hover:border-danger/30 hover:bg-danger/6"
            >
              Desactivar
            </button>
          ) : null}
        </div>
      )
    }
  ];
}
