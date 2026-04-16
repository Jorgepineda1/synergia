import { uniqueById } from "@/lib/collections/entity";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";

type OrganizationSnapshot = {
  gerencias: Gerencia[];
  areas: Area[];
  cargos: Cargo[];
};

function sortByName<Item extends { name: string }>(items: Item[]) {
  return [...items].sort((left, right) => left.name.localeCompare(right.name));
}

export function deriveOrganizationSnapshot(cargos: Cargo[]): OrganizationSnapshot {
  return {
    gerencias: sortByName(uniqueById(cargos.map((cargo) => cargo.area.gerencia))),
    areas: sortByName(uniqueById(cargos.map((cargo) => cargo.area))),
    cargos: sortByName(cargos)
  };
}

export function deriveGerenciasFromCargos(cargos: Cargo[]) {
  return deriveOrganizationSnapshot(cargos).gerencias;
}

export function filterCargosByGerencia(
  cargos: Cargo[],
  gerenciaName: string,
  requireActiveHierarchy = false
) {
  return cargos.filter((cargo) => {
    if (gerenciaName && cargo.area.gerencia.name !== gerenciaName) {
      return false;
    }

    if (!requireActiveHierarchy) {
      return true;
    }

    return (
      cargo.state && cargo.area.state && cargo.area.gerencia.state
    );
  });
}
