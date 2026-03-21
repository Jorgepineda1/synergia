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

  function updateGerencia(
    gerenciaId: number,
    payload: { name: string; description: string }
  ) {
    if (!session.isRoot) return;

    const currentGerencia = gerencias.find((item) => item.id === gerenciaId);
    if (!currentGerencia) return;

    const nextGerencia: Gerencia = {
      ...currentGerencia,
      name: payload.name,
      description: payload.description || null
    };

    setGerencias((previous) =>
      previous.map((gerencia) => (gerencia.id === gerenciaId ? nextGerencia : gerencia))
    );
    setAreas((previous) =>
      previous.map((area) =>
        area.gerencia.id === gerenciaId ? { ...area, gerencia: nextGerencia } : area
      )
    );
    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.area.gerencia.id === gerenciaId
          ? {
              ...cargo,
              area: {
                ...cargo.area,
                gerencia: nextGerencia
              }
            }
          : cargo
      )
    );
    session.setNotice(`Gerencia ${payload.name} actualizada localmente.`);
  }

  function toggleGerenciaState(gerenciaId: number) {
    if (!session.isRoot) return;

    const gerencia = gerencias.find((item) => item.id === gerenciaId);
    if (!gerencia) return;

    const nextState = !gerencia.state;
    const nextGerencia = { ...gerencia, state: nextState };

    setGerencias((previous) =>
      previous.map((gerencia) =>
        gerencia.id === gerenciaId ? nextGerencia : gerencia
      )
    );
    setAreas((previous) =>
      previous.map((area) =>
        area.gerencia.id === gerenciaId ? { ...area, gerencia: nextGerencia } : area
      )
    );
    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.area.gerencia.id === gerenciaId
          ? {
              ...cargo,
              area: {
                ...cargo.area,
                gerencia: nextGerencia
              }
            }
          : cargo
      )
    );
    session.setNotice(
      `Gerencia ${gerencia.state ? "desactivada" : "activada"} localmente en la vista.`
    );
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

  function updateArea(areaId: number, payload: { name: string; gerenciaId: number }) {
    if (!session.isRoot) return;

    const currentArea = areas.find((item) => item.id === areaId);
    const gerencia = gerencias.find((item) => item.id === payload.gerenciaId);
    if (!currentArea || !gerencia) return;

    const nextArea: Area = {
      ...currentArea,
      name: payload.name,
      gerencia
    };

    setAreas((previous) =>
      previous.map((area) => (area.id === areaId ? nextArea : area))
    );
    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.area.id === areaId ? { ...cargo, area: nextArea } : cargo
      )
    );
    session.setNotice(`Area ${payload.name} actualizada localmente.`);
  }

  function toggleAreaState(areaId: number) {
    if (!session.isRoot) return;

    const area = areas.find((item) => item.id === areaId);
    if (!area) return;

    const nextState = !area.state;
    const nextArea = { ...area, state: nextState };

    setAreas((previous) =>
      previous.map((area) => (area.id === areaId ? nextArea : area))
    );
    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.area.id === areaId ? { ...cargo, area: nextArea } : cargo
      )
    );
    session.setNotice(
      `Area ${area.state ? "desactivada" : "activada"} localmente en la vista.`
    );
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

  function updateCargo(
    cargoId: number,
    payload: { name: string; description: string; areaId: number }
  ) {
    if (!session.isRoot) return;

    const cargo = cargosState.find((item) => item.id === cargoId);
    const area = areas.find((item) => item.id === payload.areaId);
    if (!cargo || !area) return;

    setCargosState((previous) =>
      previous.map((currentCargo) =>
        currentCargo.id === cargoId
          ? {
              ...currentCargo,
              name: payload.name,
              description: payload.description || null,
              area
            }
          : currentCargo
      )
    );
    session.setNotice(`Cargo ${payload.name} actualizado localmente.`);
  }

  function toggleCargoState(cargoId: number) {
    if (!session.isRoot) return;

    const cargo = cargosState.find((item) => item.id === cargoId);
    if (!cargo) return;

    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.id === cargoId ? { ...cargo, state: !cargo.state } : cargo
      )
    );
    session.setNotice(
      `Cargo ${cargo.state ? "desactivado" : "activado"} localmente en la vista.`
    );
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
    updateGerencia,
    toggleGerenciaState,
    createArea,
    updateArea,
    toggleAreaState,
    createCargo,
    updateCargo,
    toggleCargoState,
    availableUserFormCargos
  };
}
