import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { Role } from "@/lib/types/role";

export const rolesSearchConfig: TableSearchConfig<Role> = {
  placeholder: "Buscar por nombre o descripcion",
  matches: (role, query) =>
    role.name.toLowerCase().includes(query) ||
    role.description?.toLowerCase().includes(query) === true
};

export const rolesFiltersConfig: TableFilterConfig<Role>[] = [
  {
    id: "activeOnly",
    label: "Estado",
    type: "boolean",
    checkboxLabel: "Solo roles activos",
    getValue: (role) => role.state
  }
];
