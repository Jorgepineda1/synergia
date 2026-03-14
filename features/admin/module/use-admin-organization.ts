"use client";

import { useEffect, useMemo, useState } from "react";

import type { AdminModuleSession } from "@/features/admin/module/types";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";

type UseAdminOrganizationParams = {
  session: AdminModuleSession;
  cargos: Cargo[];
  selectedGerenciaName: string;
};

function uniqueById<T extends { id: number }>(items: T[]) {
  return items.filter(
    (item, index, collection) =>
      collection.findIndex((current) => current.id === item.id) === index
  );
}

export function useAdminOrganization({
  session,
  cargos,
  selectedGerenciaName
}: UseAdminOrganizationParams) {
  const [gerencias, setGerencias] = useState<Gerencia[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [cargosState, setCargosState] = useState<Cargo[]>([]);

  useEffect(() => {
    if (!cargos.length) return;

    setGerencias((previous) =>
      previous.length ? previous : uniqueById(cargos.map((cargo) => cargo.area.gerencia))
    );

    setAreas((previous) =>
      previous.length ? previous : uniqueById(cargos.map((cargo) => cargo.area))
    );

    setCargosState((previous) => (previous.length ? previous : cargos));
  }, [cargos]);

  function createGerencia(payload: { name: string; description: string }) {
    if (!session.isRoot) return;

    const nextId = Math.max(0, ...gerencias.map((gerencia) => gerencia.id)) + 1;
    setGerencias((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true
      }
    ]);
    session.setNotice(`Gerencia ${payload.name} agregada localmente.`);
  }

  function deactivateGerencia(gerenciaId: number) {
    if (!session.isRoot) return;

    setGerencias((previous) =>
      previous.map((gerencia) =>
        gerencia.id === gerenciaId ? { ...gerencia, state: false } : gerencia
      )
    );
    session.setNotice("Gerencia desactivada localmente en la vista.");
  }

  function createArea(payload: { name: string; gerenciaId: number }) {
    if (!session.isRoot) return;

    const gerencia = gerencias.find((item) => item.id === payload.gerenciaId);
    if (!gerencia) return;

    const nextId = Math.max(0, ...areas.map((area) => area.id)) + 1;
    setAreas((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        state: true,
        id_responsable: null,
        gerencia
      }
    ]);
    session.setNotice(`Area ${payload.name} agregada localmente.`);
  }

  function deactivateArea(areaId: number) {
    if (!session.isRoot) return;

    setAreas((previous) =>
      previous.map((area) => (area.id === areaId ? { ...area, state: false } : area))
    );
    session.setNotice("Area desactivada localmente en la vista.");
  }

  function createCargo(payload: {
    name: string;
    description: string;
    areaId: number;
  }) {
    if (!session.isRoot) return;

    const area = areas.find((item) => item.id === payload.areaId);
    if (!area) return;

    const nextId = Math.max(0, ...cargosState.map((cargo) => cargo.id)) + 1;
    setCargosState((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true,
        area
      }
    ]);
    session.setNotice(`Cargo ${payload.name} agregado localmente.`);
  }

  function deactivateCargo(cargoId: number) {
    if (!session.isRoot) return;

    setCargosState((previous) =>
      previous.map((cargo) => (cargo.id === cargoId ? { ...cargo, state: false } : cargo))
    );
    session.setNotice("Cargo desactivado localmente en la vista.");
  }

  const availableUserFormCargos = useMemo(
    () =>
      cargosState.filter(
        (cargo) =>
          cargo.state &&
          (!selectedGerenciaName || cargo.area.gerencia.name === selectedGerenciaName)
      ),
    [cargosState, selectedGerenciaName]
  );

  return {
    gerencias,
    areas,
    cargos: cargosState,
    createGerencia,
    deactivateGerencia,
    createArea,
    deactivateArea,
    createCargo,
    deactivateCargo,
    availableUserFormCargos
  };
}
