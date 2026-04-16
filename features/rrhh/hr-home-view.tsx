"use client";

import { EmployeesPanel } from "@/features/rrhh/employees-panel";
import { useHrModuleContext } from "@/features/rrhh/hr-module-provider";

export function HrHomeView() {
  const {
    employees,
    cargos,
    gerencias,
    availableEmployeeFormCargos,
    canCreateEmployees,
    canUpdateEmployees,
    canDeleteEmployees,
    dataLoading,
    loading,
    employeeForm,
    setEmployeeForm,
    handleCreateEmployee,
    handleUpdateEmployee,
    handleDeactivateEmployee,
    selectEmployeeFormGerencia
  } = useHrModuleContext();

  return (
    <EmployeesPanel
      employees={employees}
      cargos={cargos}
      gerencias={gerencias}
      availableCargos={availableEmployeeFormCargos}
      managerOptions={employees}
      canCreateEmployees={canCreateEmployees}
      canUpdateEmployees={canUpdateEmployees}
      canDeleteEmployees={canDeleteEmployees}
      loading={loading}
      dataLoading={dataLoading}
      employeeForm={employeeForm}
      setEmployeeForm={setEmployeeForm}
      onCreateEmployee={handleCreateEmployee}
      onUpdateEmployee={handleUpdateEmployee}
      onDeactivateEmployee={handleDeactivateEmployee}
      onSelectGerencia={selectEmployeeFormGerencia}
    />
  );
}
