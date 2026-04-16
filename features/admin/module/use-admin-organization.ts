"use client";

import { useEffect, useMemo, useState } from "react";

import type { AdminModuleSession } from "@/features/admin/module/types";
import {
  appendSortedById,
  replaceSortedById
} from "@/lib/collections/entity";
import {
  deriveOrganizationSnapshot,
  filterCargosByGerencia
} from "@/lib/organization/derived";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";

type UseAdminOrganizationParams = {
  session: AdminModuleSession;
  cargos: Cargo[];
  selectedGerenciaName: string;
};

export function useAdminOrganization({
  session,
  cargos,
  selectedGerenciaName
}: UseAdminOrganizationParams) {
  const sourceSnapshot = useMemo(() => deriveOrganizationSnapshot(cargos), [cargos]);
  const [gerencias, setGerencias] = useState<Gerencia[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [cargosState, setCargosState] = useState<Cargo[]>([]);

  useEffect(() => {
    if (!sourceSnapshot.cargos.length) {
      setGerencias([]);
      setAreas([]);
      setCargosState([]);
      return;
    }

    setGerencias((previous) =>
      previous.length ? previous : sourceSnapshot.gerencias
    );

    setAreas((previous) =>
      previous.length ? previous : sourceSnapshot.areas
    );

    setCargosState((previous) => (previous.length ? previous : sourceSnapshot.cargos));
  }, [sourceSnapshot]);

  function createGerencia(payload: { name: string; description: string }) {
    if (!session.canCreateGerencias) return;

    const nextId = Math.max(0, ...gerencias.map((gerencia) => gerencia.id)) + 1;
    setGerencias((previous) =>
      appendSortedById(previous, {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true
      })
    );
    session.setNotice(`Gerencia ${payload.name} agregada localmente.`);
  }

  function updateGerencia(
    gerenciaId: number,
    payload: { name: string; description: string }
  ) {
    if (!session.canUpdateGerencias) return;

    const currentGerencia = gerencias.find((item) => item.id === gerenciaId);
    if (!currentGerencia) return;

    const nextGerencia: Gerencia = {
      ...currentGerencia,
      name: payload.name,
      description: payload.description || null
    };

    setGerencias((previous) => replaceSortedById(previous, nextGerencia));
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
    if (!session.canUpdateGerencias) return;

    const gerencia = gerencias.find((item) => item.id === gerenciaId);
    if (!gerencia) return;

    const nextState = !gerencia.state;
    const nextGerencia = { ...gerencia, state: nextState };

    setGerencias((previous) => replaceSortedById(previous, nextGerencia));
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
    if (!session.canCreateAreas) return;

    const gerencia = gerencias.find((item) => item.id === payload.gerenciaId);
    if (!gerencia) return;

    const nextId = Math.max(0, ...areas.map((area) => area.id)) + 1;
    setAreas((previous) =>
      appendSortedById(previous, {
        id: nextId,
        name: payload.name,
        state: true,
        id_responsable: null,
        gerencia
      })
    );
    session.setNotice(`Area ${payload.name} agregada localmente.`);
  }

  function updateArea(areaId: number, payload: { name: string; gerenciaId: number }) {
    if (!session.canUpdateAreas) return;

    const currentArea = areas.find((item) => item.id === areaId);
    const gerencia = gerencias.find((item) => item.id === payload.gerenciaId);
    if (!currentArea || !gerencia) return;

    const nextArea: Area = {
      ...currentArea,
      name: payload.name,
      gerencia
    };

    setAreas((previous) => replaceSortedById(previous, nextArea));
    setCargosState((previous) =>
      previous.map((cargo) =>
        cargo.area.id === areaId ? { ...cargo, area: nextArea } : cargo
      )
    );
    session.setNotice(`Area ${payload.name} actualizada localmente.`);
  }

  function toggleAreaState(areaId: number) {
    if (!session.canUpdateAreas) return;

    const area = areas.find((item) => item.id === areaId);
    if (!area) return;

    const nextState = !area.state;
    const nextArea = { ...area, state: nextState };

    setAreas((previous) => replaceSortedById(previous, nextArea));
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
    if (!session.canCreateCargos) return;

    const area = areas.find((item) => item.id === payload.areaId);
    if (!area) return;

    const nextId = Math.max(0, ...cargosState.map((cargo) => cargo.id)) + 1;
    setCargosState((previous) =>
      appendSortedById(previous, {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true,
        area
      })
    );
    session.setNotice(`Cargo ${payload.name} agregado localmente.`);
  }

  function updateCargo(
    cargoId: number,
    payload: { name: string; description: string; areaId: number }
  ) {
    if (!session.canUpdateCargos) return;

    const cargo = cargosState.find((item) => item.id === cargoId);
    const area = areas.find((item) => item.id === payload.areaId);
    if (!cargo || !area) return;

    setCargosState((previous) =>
      replaceSortedById(previous, {
        ...cargo,
        name: payload.name,
        description: payload.description || null,
        area
      })
    );
    session.setNotice(`Cargo ${payload.name} actualizado localmente.`);
  }

  function toggleCargoState(cargoId: number) {
    if (!session.canUpdateCargos) return;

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
      filterCargosByGerencia(cargosState, selectedGerenciaName, true),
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
