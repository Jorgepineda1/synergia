"use client";

import { useMemo, useState, type FormEvent } from "react";

import { DataTable } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import { createAdminEmployeeColumns } from "@/features/admin/employees/employee-table-columns";
import { EditEmployeeModal } from "@/features/rrhh/employees/edit-employee-modal";
import {
  createEmployeeFormStateFromEmployee,
  defaultEmployeeFormState
} from "@/features/rrhh/module/constants";
import {
  adminEmployeesFiltersConfig,
  adminEmployeesSearchConfig
} from "@/lib/table-configs/admin/employees-table";
import type { Employee } from "@/lib/types/employee";
import { useFeedback } from "@/providers/feedback-provider";

export function AdminEmployeesView() {
  const feedback = useFeedback();
  const {
    cargos,
    employees,
    gerencias,
    dataLoading,
    canUpdateEmployees,
    canDeleteEmployees,
    loading,
    handleDeactivateEmployee,
    handleUpdateEmployee
  } = useAdminModuleContext();
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeForm, setEmployeeForm] = useState(defaultEmployeeFormState);

  const activeCount = useMemo(
    () => employees.filter((employee) => employee.state ?? true).length,
    [employees]
  );

  const inactiveCount = employees.length - activeCount;

  const columns = useMemo(
    () =>
      createAdminEmployeeColumns({
        canUpdateEmployees,
        canDeleteEmployees,
        onEditEmployee: (employee) => {
          setEmployeeForm(createEmployeeFormStateFromEmployee(employee));
          setEditingEmployee(employee);
        },
        onToggleEmployeeState: async (employee) => {
          const isActive = employee.state ?? true;
          const confirmed = await feedback.confirm({
            variant: isActive ? "danger" : "primary",
            title: isActive ? "Desactivar empleado" : "Reactivar empleado",
            description: isActive
              ? `El empleado ${employee.nombre} pasara a estado inactivo.`
              : `El empleado ${employee.nombre} volvera a estar disponible en RRHH.`,
            confirmLabel: isActive ? "Desactivar" : "Reactivar"
          });

          if (!confirmed) return;

          if (isActive) {
            await handleDeactivateEmployee(employee);
            return;
          }

          await handleUpdateEmployee(employee.id, { state: true });
        }
      }),
    [canDeleteEmployees, canUpdateEmployees, feedback, handleDeactivateEmployee, handleUpdateEmployee]
  );

  const availableCargos = useMemo(
    () =>
      cargos.filter(
        (cargo) =>
          cargo.state &&
          cargo.area.state &&
          cargo.area.gerencia.state &&
          cargo.area.gerencia.name === employeeForm.gerenciaName
      ),
    [cargos, employeeForm.gerenciaName]
  );

  function closeEditor() {
    setEditingEmployee(null);
    setEmployeeForm(defaultEmployeeFormState);
  }

  return (
    <section className="grid gap-6">
      {editingEmployee ? (
        <EditEmployeeModal
          availableCargos={availableCargos}
          employeeForm={employeeForm}
          gerencias={gerencias}
          loading={loading}
          managerOptions={employees.filter((employee) => employee.id !== editingEmployee.id)}
          moduleLabel="Administracion"
          title="Editar empleado"
          description="Admin puede corregir datos laborales y mantener consistencia sobre empleados activos o inactivos."
          onClose={closeEditor}
          onSelectGerencia={(gerenciaName) =>
            setEmployeeForm((previous) => ({
              ...previous,
              gerenciaName,
              cargoId: ""
            }))
          }
          onUpdateEmployee={async (employeeId, event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const trimmedNombre = employeeForm.nombre.trim();
            const trimmedNumeroDocumento = employeeForm.numeroDocumento.trim();
            const trimmedEmail = employeeForm.email.trim();
            const trimmedCargoId = employeeForm.cargoId.trim();

            if (!trimmedNombre || !trimmedNumeroDocumento || !trimmedEmail || !trimmedCargoId) {
              feedback.showAlert({
                variant: "error",
                title: "Datos incompletos",
                description:
                  "Completa nombre, documento, correo y cargo para actualizar el empleado."
              });
              return;
            }

            await handleUpdateEmployee(employeeId, {
              nombre: trimmedNombre,
              tipo_documento: employeeForm.tipoDocumento,
              numero_documento: trimmedNumeroDocumento,
              email: trimmedEmail,
              cargo_id: Number(trimmedCargoId),
              ...(employeeForm.jefeId
                ? { jefe_id: Number(employeeForm.jefeId) }
                : { jefe_id: null })
            });
            closeEditor();
          }}
          selectedEmployee={editingEmployee}
          setEmployeeForm={setEmployeeForm}
        />
      ) : null}

      <Panel
        title="Gestion de empleados"
        right={
          <div className="flex flex-wrap items-center gap-3">
            <PillBadge label={`${employees.length} registrados`} />
            <PillBadge label={`${activeCount} activos`} />
            <PillBadge label={`${inactiveCount} inactivos`} />
          </div>
        }
      >
        <div className="mb-4 rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
          Admin funciona como capa de gobierno: aqui puedes auditar empleados,
          consultar inactivos y reactivarlos cuando sea necesario.
        </div>

        <DataTable
          loading={dataLoading}
          columns={columns}
          rows={employees}
          rowKey={(employee) => employee.id}
          search={adminEmployeesSearchConfig}
          filters={adminEmployeesFiltersConfig}
          initialPageSize={10}
          emptyMessage="No hay empleados para mostrar."
        />
      </Panel>
    </section>
  );
}
