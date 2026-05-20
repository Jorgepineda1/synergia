"use client";

import { useMemo } from "react";

import { ItemsManagementView } from "@/features/onboarding-catalog/items-management-view";
import { TemplatesManagementView } from "@/features/onboarding-catalog/templates-management-view";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, UserRead } from "@/lib/types/user";

function getCurrentUserAreaId(currentUser: unknown) {
  const user = currentUser as Partial<UserRead> | null;
  return user?.cargo?.area.id ?? null;
}

export function JefeAreaTemplatesView() {
  const { areas, cargos, onboarding, session, subordinados } =
    useJefeAreaModuleContext();

  const managedAreaIds = useMemo(() => {
    const ids = new Set<number>();
    for (const employee of subordinados) ids.add(employee.cargo.area.id);
    for (const process of onboarding) ids.add(process.empleado.cargo.area.id);

    const currentUserAreaId = getCurrentUserAreaId(session.currentUser);
    if (currentUserAreaId) ids.add(currentUserAreaId);

    return Array.from(ids);
  }, [onboarding, session.currentUser, subordinados]);

  const derivedCargos = useMemo(() => {
    const byId = new Map<number, Cargo>();
    for (const cargo of cargos) {
      if (!managedAreaIds.length || managedAreaIds.includes(cargo.area.id)) {
        byId.set(cargo.id, cargo);
      }
    }
    for (const employee of subordinados) byId.set(employee.cargo.id, employee.cargo);
    for (const process of onboarding) {
      byId.set(process.empleado.cargo.id, process.empleado.cargo);
    }
    return Array.from(byId.values());
  }, [cargos, managedAreaIds, onboarding, subordinados]);

  const derivedAreas = useMemo(() => {
    const byId = new Map<number, Area>();
    for (const area of areas) {
      if (!managedAreaIds.length || managedAreaIds.includes(area.id)) {
        byId.set(area.id, area);
      }
    }
    for (const cargo of derivedCargos) byId.set(cargo.area.id, cargo.area);
    return Array.from(byId.values());
  }, [areas, derivedCargos, managedAreaIds]);

  return (
    <section className="grid gap-6">
      <TemplatesManagementView
        authHeader={session.authHeader}
        cargos={derivedCargos}
        forcedAreaIds={managedAreaIds}
        title="Plantillas de mi area"
      />
      <ItemsManagementView
        authHeader={session.authHeader}
        areas={derivedAreas}
        forcedAreaIds={managedAreaIds}
        title="Items de mi area"
      />
    </section>
  );
}
