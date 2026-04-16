import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { Employee } from "@/lib/types/employee";

function uniqueOptions(values: Array<{ label: string; value: string }>) {
  return values.filter(
    (option, index, array) =>
      array.findIndex((item) => item.value === option.value) === index
  );
}

export const adminEmployeesSearchConfig: TableSearchConfig<Employee> = {
  placeholder: "Buscar por nombre, documento o email",
  matches: (employee, query) =>
    employee.nombre.toLowerCase().includes(query) ||
    employee.numero_documento.toLowerCase().includes(query) ||
    employee.email.toLowerCase().includes(query)
};

export const adminEmployeesFiltersConfig: TableFilterConfig<Employee>[] = [
  {
    id: "gerencia",
    label: "Gerencia",
    type: "select",
    placeholder: "Todas las gerencias",
    getValue: (employee) => employee.cargo.area.gerencia.name,
    getOptions: (rows) =>
      uniqueOptions(
        rows.map((employee) => ({
          label: employee.cargo.area.gerencia.name,
          value: employee.cargo.area.gerencia.name
        }))
      ).sort((a, b) => a.label.localeCompare(b.label))
  },
  {
    id: "area",
    label: "Area",
    type: "select",
    placeholder: "Todas las areas",
    getValue: (employee) => employee.cargo.area.name,
    getOptions: (rows) =>
      uniqueOptions(
        rows.map((employee) => ({
          label: employee.cargo.area.name,
          value: employee.cargo.area.name
        }))
      ).sort((a, b) => a.label.localeCompare(b.label))
  },
  {
    id: "estado",
    label: "Solo activos",
    type: "boolean",
    checkboxLabel: "Solo empleados activos",
    getValue: (employee) => employee.state ?? true
  }
];
