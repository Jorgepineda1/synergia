"use client";

import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { CreateEmployeeModal } from "@/features/rrhh/employees/create-employee-modal";
import { EditEmployeeModal } from "@/features/rrhh/employees/edit-employee-modal";
import { createEmployeeColumns } from "@/features/rrhh/employees/employee-table-columns";
import type { EmployeesPanelProps } from "@/features/rrhh/employees/types";
import {
  createEmployeeFormStateFromEmployee,
  defaultEmployeeFormState
} from "@/features/rrhh/module/constants";
import type { Employee } from "@/lib/types/employee";
import {
  createEmployeesFiltersConfig,
  employeesSearchConfig
} from "@/lib/table-configs/hr/employees-table";

export function EmployeesPanel({
  employees,
  gerencias,
  cargos,
  availableCargos,
  managerOptions,
  canCreateEmployees,
  canUpdateEmployees,
  canDeleteEmployees,
  loading,
  dataLoading,
  employeeForm,
  setEmployeeForm,
  onCreateEmployee,
  onUpdateEmployee,
  onDeactivateEmployee,
  onSelectGerencia
}: EmployeesPanelProps) {
  const columns = createEmployeeColumns({
    canUpdateEmployees,
    canDeleteEmployees,
    onEditEmployee: openEditModal,
    onDeactivateEmployee
  });
  const filters = createEmployeesFiltersConfig({
    gerencias,
    cargos,
    managerOptions
  });
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  function openEditModal(employee: Employee) {
    setEmployeeForm(createEmployeeFormStateFromEmployee(employee));
    setEditingEmployee(employee);
  }

  function closeCreateModal() {
    setIsCreateModalOpen(false);
    setEmployeeForm(defaultEmployeeFormState);
  }

  function closeEditModal() {
    setEditingEmployee(null);
    setEmployeeForm(defaultEmployeeFormState);
  }

  return (
    <>
      <section className="grid gap-6">
        <Panel
          title="Base de empleados"
          right={
            <div className="flex flex-wrap items-center justify-end gap-3">
              <PillBadge label={`${employees.length} registros`} />
              {canCreateEmployees ? (
                <Link
                  href="/rrhh/procesos-ingreso"
                  className="inline-flex items-center gap-2 rounded-xl border border-brand-primary/15 bg-brand-primary/[0.04] px-4 py-2 text-sm font-semibold text-brand-primary transition hover:border-brand-primary/30 hover:bg-brand-primary/[0.08]"
                >
                  <span className="material-symbols-rounded text-[20px]">
                    person_add
                  </span>
                  Nuevo proceso de ingreso
                </Link>
              ) : null}
              {canCreateEmployees ? (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50]"
                >
                  Alta de empleado
                </button>
              ) : null}
            </div>
          }
        >
          <DataTable
            loading={dataLoading}
            columns={columns}
            rows={employees}
            rowKey={(employee) => employee.id}
            search={employeesSearchConfig}
            filters={filters}
            initialPageSize={5}
            emptyMessage="Todavia no hay empleados registrados."
          />
        </Panel>
        {!canCreateEmployees && !canUpdateEmployees && !canDeleteEmployees ? (
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
            Tu usuario puede consultar empleados, pero no tiene permisos para ejecutar acciones de gestion.
          </div>
        ) : null}
      </section>

      {canCreateEmployees && isCreateModalOpen ? (
        <CreateEmployeeModal
          availableCargos={availableCargos}
          employeeForm={employeeForm}
          gerencias={gerencias}
          loading={loading}
          managerOptions={managerOptions}
          onCreateEmployee={onCreateEmployee}
          onClose={closeCreateModal}
          onSelectGerencia={onSelectGerencia}
          setEmployeeForm={setEmployeeForm}
        />
      ) : null}

      {canUpdateEmployees && editingEmployee ? (
        <EditEmployeeModal
          availableCargos={availableCargos}
          employeeForm={employeeForm}
          gerencias={gerencias}
          loading={loading}
          managerOptions={managerOptions.filter(
            (employee) => employee.id !== editingEmployee.id
          )}
          onClose={closeEditModal}
          onSelectGerencia={onSelectGerencia}
          onUpdateEmployee={async (employeeId, event) => {
            await onUpdateEmployee(employeeId, event);
            closeEditModal();
          }}
          selectedEmployee={editingEmployee}
          setEmployeeForm={setEmployeeForm}
        />
      ) : null}
    </>
  );
}
