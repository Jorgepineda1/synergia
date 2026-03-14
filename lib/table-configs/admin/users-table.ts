import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { UserRead } from "@/lib/types/user";

function uniqueOptions(values: Array<{ label: string; value: string }>) {
  return values.filter(
    (option, index, array) =>
      array.findIndex((item) => item.value === option.value) === index
  );
}

export const usersSearchConfig: TableSearchConfig<UserRead> = {
  placeholder: "Buscar por usuario, nombre o email",
  matches: (user, query) =>
    user.username.toLowerCase().includes(query) ||
    user.email.toLowerCase().includes(query) ||
    user.full_name?.toLowerCase().includes(query) === true
};

export const usersFiltersConfig: TableFilterConfig<UserRead>[] = [
  {
    id: "gerencia",
    label: "Gerencia",
    type: "select",
    placeholder: "Todas las gerencias",
    getValue: (user) => user.cargo?.area.gerencia.name ?? null,
    getOptions: (rows) =>
      uniqueOptions(
        rows
          .map((user) => user.cargo?.area.gerencia.name)
          .filter(Boolean)
          .map((name) => ({ label: String(name), value: String(name) }))
      )
  },
  {
    id: "area",
    label: "Área",
    type: "select",
    placeholder: "Todas las áreas",
    getValue: (user) => user.cargo?.area.name ?? null,
    getOptions: (rows) =>
      uniqueOptions(
        rows
          .map((user) => user.cargo?.area.name)
          .filter(Boolean)
          .map((name) => ({ label: String(name), value: String(name) }))
      )
  },
  {
    id: "cargo",
    label: "Cargo",
    type: "select",
    placeholder: "Todos los cargos",
    getValue: (user) => user.cargo?.name ?? null,
    getOptions: (rows) =>
      uniqueOptions(
        rows
          .map((user) => user.cargo?.name)
          .filter(Boolean)
          .map((name) => ({ label: String(name), value: String(name) }))
      )
  },
  {
    id: "activeOnly",
    label: "Estado",
    type: "boolean",
    checkboxLabel: "Solo usuarios activos",
    getValue: (user) => user.state && user.is_active
  }
];
