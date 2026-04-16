import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { Cargo } from "@/lib/types/cargo";
import type { Employee } from "@/lib/types/employee";
import type { Gerencia } from "@/lib/types/user";

function uniqueOptions(values: Array<{ label: string; value: string }>) {
  return values.filter(
    (option, index, array) =>
      array.findIndex((item) => item.value === option.value) === index
  );
}

export const employeesSearchConfig: TableSearchConfig<Employee> = {
  placeholder: "Buscar por nombre, documento o email",
  matches: (employee, query) =>
    employee.nombre.toLowerCase().includes(query) ||
    employee.numero_documento.toLowerCase().includes(query) ||
    employee.email.toLowerCase().includes(query)
};

export function createEmployeesFiltersConfig({
  gerencias,
  cargos,
  managerOptions
}: {
  gerencias: Gerencia[];
  cargos: Cargo[];
  managerOptions: Employee[];
}): TableFilterConfig<Employee>[] {
  const areaOptions = uniqueOptions(
    cargos.map((cargo) => ({
      label: cargo.area.name,
      value: cargo.area.name
    }))
  ).sort((a, b) => a.label.localeCompare(b.label));

  const cargoOptions = uniqueOptions(
    cargos.map((cargo) => ({
      label: cargo.name,
      value: cargo.name
    }))
  ).sort((a, b) => a.label.localeCompare(b.label));

  const managerFilterOptions = uniqueOptions(
    managerOptions.map((employee) => ({
      label: employee.nombre,
      value: employee.nombre
    }))
  ).sort((a, b) => a.label.localeCompare(b.label));

  return [
    {
      id: "gerencia",
      label: "Gerencia",
      type: "select",
      placeholder: "Todas las gerencias",
      getValue: (employee) => employee.cargo.area.gerencia.name,
      options: gerencias
        .map((gerencia) => ({
          label: gerencia.name,
          value: gerencia.name
        }))
        .sort((a, b) => a.label.localeCompare(b.label))
    },
    {
      id: "area",
      label: "Area",
      type: "select",
      placeholder: "Todas las areas",
      getValue: (employee) => employee.cargo.area.name,
      options: areaOptions
    },
    {
      id: "cargo",
      label: "Cargo",
      type: "select",
      placeholder: "Todos los cargos",
      getValue: (employee) => employee.cargo.name,
      options: cargoOptions
    },
    {
      id: "jefe",
      label: "Jefe",
      type: "select",
      placeholder: "Todos los jefes",
      getValue: (employee) => employee.jefe?.nombre ?? null,
      options: managerFilterOptions
    }
  ];
}
