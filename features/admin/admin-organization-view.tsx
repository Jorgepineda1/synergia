"use client";

import { useMemo, useState } from "react";

import { DataTable } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import {
  defaultAreaForm,
  defaultCargoForm,
  defaultGerenciaForm,
  orgSections
} from "@/features/admin/organization/constants";
import {
  createAreaColumns,
  createCargoColumns,
  createGerenciaColumns
} from "@/features/admin/organization/columns";
import { AreaForm } from "@/features/admin/organization/forms/area-form";
import { CargoForm } from "@/features/admin/organization/forms/cargo-form";
import { GerenciaForm } from "@/features/admin/organization/forms/gerencia-form";
import { OrganizationSectionSelector } from "@/features/admin/organization/section-selector";
import type { OrgSection } from "@/features/admin/organization/types";
import {
  areasFiltersConfig,
  areasSearchConfig,
  cargosFiltersConfig,
  cargosSearchConfig,
  gerenciasSearchConfig
} from "@/lib/table-configs/admin/organization-table";

export function AdminOrganizationView() {
  const {
    areas,
    cargos,
    canManageOrganization,
    createArea,
    createCargo,
    createGerencia,
    deactivateArea,
    deactivateCargo,
    deactivateGerencia,
    gerencias
  } = useAdminModuleContext();
  const [activeSection, setActiveSection] = useState<OrgSection>("gerencias");
  const [gerenciaForm, setGerenciaForm] = useState(defaultGerenciaForm);
  const [areaForm, setAreaForm] = useState(defaultAreaForm);
  const [cargoForm, setCargoForm] = useState(defaultCargoForm);

  const counts = useMemo(
    () => ({
      gerencias: gerencias.length,
      areas: areas.length,
      cargos: cargos.length
    }),
    [areas.length, cargos.length, gerencias.length]
  );

  const gerenciaColumns = useMemo(
    () =>
      createGerenciaColumns({
        canManage: canManageOrganization,
        onDeactivate: deactivateGerencia
      }),
    [canManageOrganization, deactivateGerencia]
  );

  const areaColumns = useMemo(
    () =>
      createAreaColumns({
        canManage: canManageOrganization,
        onDeactivate: deactivateArea
      }),
    [canManageOrganization, deactivateArea]
  );

  const cargoColumns = useMemo(
    () =>
      createCargoColumns({
        canManage: canManageOrganization,
        onDeactivate: deactivateCargo
      }),
    [canManageOrganization, deactivateCargo]
  );

  return (
    <section className="grid gap-6">
      <OrganizationSectionSelector
        sections={orgSections}
        activeSection={activeSection}
        onChange={setActiveSection}
        counts={counts}
      />

      {activeSection === "gerencias" ? (
        <Panel
          title="Gerencias"
          right={<PillBadge label={`${gerencias.length} registradas`} />}
        >
          <DataTable
            columns={gerenciaColumns}
            rows={gerencias}
            rowKey={(gerencia) => gerencia.id}
            search={gerenciasSearchConfig}
            initialPageSize={5}
            emptyMessage="No hay gerencias para los filtros seleccionados."
          />

          {canManageOrganization ? (
            <GerenciaForm
              form={gerenciaForm}
              setForm={setGerenciaForm}
              onSubmit={() => {
                createGerencia(gerenciaForm);
                setGerenciaForm(defaultGerenciaForm);
              }}
            />
          ) : null}
        </Panel>
      ) : null}

      {activeSection === "areas" ? (
        <Panel title="Areas" right={<PillBadge label={`${areas.length} registradas`} />}>
          <DataTable
            columns={areaColumns}
            rows={areas}
            rowKey={(area) => area.id}
            search={areasSearchConfig}
            filters={areasFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay areas para los filtros seleccionados."
          />

          {canManageOrganization ? (
            <AreaForm
              form={areaForm}
              gerencias={gerencias}
              setForm={setAreaForm}
              onSubmit={() => {
                createArea({
                  name: areaForm.name,
                  gerenciaId: Number(areaForm.gerenciaId)
                });
                setAreaForm(defaultAreaForm);
              }}
            />
          ) : null}
        </Panel>
      ) : null}

      {activeSection === "cargos" ? (
        <Panel title="Cargos" right={<PillBadge label={`${cargos.length} registrados`} />}>
          <DataTable
            columns={cargoColumns}
            rows={cargos}
            rowKey={(cargo) => cargo.id}
            search={cargosSearchConfig}
            filters={cargosFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay cargos para los filtros seleccionados."
          />

          {canManageOrganization ? (
            <CargoForm
              form={cargoForm}
              areas={areas}
              setForm={setCargoForm}
              onSubmit={() => {
                createCargo({
                  name: cargoForm.name,
                  description: cargoForm.description,
                  areaId: Number(cargoForm.areaId)
                });
                setCargoForm(defaultCargoForm);
              }}
            />
          ) : null}
        </Panel>
      ) : null}
    </section>
  );
}
