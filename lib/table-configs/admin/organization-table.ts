import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import type { Area, Cargo, Gerencia } from "@/lib/types/user";

function uniqueOptions(values: Array<{ label: string; value: string }>) {
  return values.filter(
    (option, index, array) =>
      array.findIndex((item) => item.value === option.value) === index
  );
}

export const gerenciasSearchConfig: TableSearchConfig<Gerencia> = {
  placeholder: "Buscar gerencia por nombre o descripcion",
  matches: (gerencia, query) =>
    gerencia.name.toLowerCase().includes(query) ||
    gerencia.description?.toLowerCase().includes(query) === true
};

export const areasSearchConfig: TableSearchConfig<Area> = {
  placeholder: "Buscar area por nombre",
  matches: (area, query) => area.name.toLowerCase().includes(query)
};

export const areasFiltersConfig: TableFilterConfig<Area>[] = [
  {
    id: "gerencia",
    label: "Gerencia",
    type: "select",
    placeholder: "Todas las gerencias",
    getValue: (area) => area.gerencia.name,
    getOptions: (rows) =>
      uniqueOptions(
        rows.map((area) => ({
          label: area.gerencia.name,
          value: area.gerencia.name
        }))
      )
  }
];

export const cargosSearchConfig: TableSearchConfig<Cargo> = {
  placeholder: "Buscar cargo por nombre o descripcion",
  matches: (cargo, query) =>
    cargo.name.toLowerCase().includes(query) ||
    cargo.description?.toLowerCase().includes(query) === true
};

export const cargosFiltersConfig: TableFilterConfig<Cargo>[] = [
  {
    id: "gerencia",
    label: "Gerencia",
    type: "select",
    placeholder: "Todas las gerencias",
    getValue: (cargo) => cargo.area.gerencia.name,
    getOptions: (rows) =>
      uniqueOptions(
        rows.map((cargo) => ({
          label: cargo.area.gerencia.name,
          value: cargo.area.gerencia.name
        }))
      )
  },
  {
    id: "area",
    label: "Área",
    type: "select",
    placeholder: "Todas las áreas",
    getValue: (cargo) => cargo.area.name,
    getOptions: (rows) =>
      uniqueOptions(
        rows.map((cargo) => ({
          label: cargo.area.name,
          value: cargo.area.name
        }))
      )
  }
];
