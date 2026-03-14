import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { AdminPermission } from "@/features/admin/admin-module-provider";

export const permissionsSearchConfig: TableSearchConfig<AdminPermission> = {
  placeholder: "Buscar permiso o descripcion",
  matches: (permission, query) =>
    permission.name.toLowerCase().includes(query) ||
    permission.description.toLowerCase().includes(query)
};

export const permissionsFiltersConfig: TableFilterConfig<AdminPermission>[] = [
  {
    id: "activeOnly",
    label: "Estado",
    type: "boolean",
    checkboxLabel: "Solo permisos activos",
    getValue: (permission) => permission.state
  }
];
