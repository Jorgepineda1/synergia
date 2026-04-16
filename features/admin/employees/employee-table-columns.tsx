"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import type { Employee } from "@/lib/types/employee";

function renderStateBadge(isActive: boolean) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {isActive ? "Activo" : "Inactivo"}
    </span>
  );
}

export function createAdminEmployeeColumns({
  canUpdateEmployees,
  canDeleteEmployees,
  onEditEmployee,
  onToggleEmployeeState
}: {
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  onEditEmployee: (employee: Employee) => void;
  onToggleEmployeeState: (employee: Employee) => void | Promise<void>;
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
      id: "estructura",
      header: "Estructura",
      cell: (employee) => (
        <div className="text-sm text-brand-gray">
          <p>{employee.cargo.area.gerencia.name}</p>
          <p>{employee.cargo.area.name}</p>
          <p className="font-medium text-ink">{employee.cargo.name}</p>
        </div>
      )
    },
    {
      id: "estado",
      header: "Estado",
      cell: (employee) => renderStateBadge(employee.state ?? true)
    }
  ];

  if (!canUpdateEmployees && !canDeleteEmployees) {
    return columns;
  }

  return [
    ...columns,
    {
      id: "acciones",
      header: "Acciones",
      className: "text-right",
      cell: (employee) => {
        const isActive = employee.state ?? true;

        return (
          <div className="flex justify-end">
            <div className="flex justify-end gap-2">
              {canUpdateEmployees ? (
                <button
                  type="button"
                  onClick={() => onEditEmployee(employee)}
                  className="rounded-xl border border-brand-primary/20 bg-white px-3 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/6"
                >
                  Editar
                </button>
              ) : null}
              {(isActive ? canDeleteEmployees : canUpdateEmployees) ? (
                <button
                  type="button"
                  onClick={() => void onToggleEmployeeState(employee)}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "border border-danger/20 bg-white text-danger hover:border-danger/30 hover:bg-danger/6"
                      : "border border-emerald-200 bg-white text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  {isActive ? "Desactivar" : "Reactivar"}
                </button>
              ) : null}
            </div>
          </div>
        );
      }
    }
  ];
}
