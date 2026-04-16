"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";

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
import { AreaFormModal } from "@/features/admin/organization/forms/area-form-modal";
import { CargoForm } from "@/features/admin/organization/forms/cargo-form";
import { CargoFormModal } from "@/features/admin/organization/forms/cargo-form-modal";
import { GerenciaForm } from "@/features/admin/organization/forms/gerencia-form";
import { GerenciaFormModal } from "@/features/admin/organization/forms/gerencia-form-modal";
import { OrganizationSectionSelector } from "@/features/admin/organization/section-selector";
import type {
  AreaFormState,
  CargoFormState,
  GerenciaFormState,
  OrgSection
} from "@/features/admin/organization/types";
import {
  areasFiltersConfig,
  areasSearchConfig,
  cargosFiltersConfig,
  cargosSearchConfig,
  gerenciasSearchConfig
} from "@/lib/table-configs/admin/organization-table";
import { useFeedback } from "@/providers/feedback-provider";

export function AdminOrganizationView() {
  const feedback = useFeedback();
  const {
    areas,
    canCreateAreas,
    canCreateCargos,
    canCreateGerencias,
    canUpdateAreas,
    canUpdateCargos,
    canUpdateGerencias,
    cargos,
    dataLoading,
    createArea,
    createCargo,
    createGerencia,
    updateArea,
    updateCargo,
    updateGerencia,
    toggleAreaState,
    toggleCargoState,
    toggleGerenciaState,
    gerencias
  } = useAdminModuleContext();
  const [activeSection, setActiveSection] = useState<OrgSection>("gerencias");
  const [gerenciaForm, setGerenciaForm] = useState(defaultGerenciaForm);
  const [areaForm, setAreaForm] = useState(defaultAreaForm);
  const [cargoForm, setCargoForm] = useState(defaultCargoForm);
  const [editingGerenciaId, setEditingGerenciaId] = useState<number | null>(null);
  const [editingGerenciaForm, setEditingGerenciaForm] =
    useState<GerenciaFormState>(defaultGerenciaForm);
  const [editingAreaId, setEditingAreaId] = useState<number | null>(null);
  const [editingAreaForm, setEditingAreaForm] = useState<AreaFormState>(defaultAreaForm);
  const [editingCargoId, setEditingCargoId] = useState<number | null>(null);
  const [editingCargoForm, setEditingCargoForm] = useState<CargoFormState>(defaultCargoForm);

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
        canManage: canUpdateGerencias,
        onEdit: (gerenciaId) => {
          const gerencia = gerencias.find((item) => item.id === gerenciaId);
          if (!gerencia) return;

          setEditingGerenciaId(gerenciaId);
          setEditingGerenciaForm({
            name: gerencia.name,
            description: gerencia.description ?? ""
          });
        },
        onToggleState: async (gerenciaId) => {
          const gerencia = gerencias.find((item) => item.id === gerenciaId);
          if (!gerencia) return;

          const confirmed = await feedback.confirm({
            variant: gerencia.state ? "danger" : "primary",
            title: gerencia.state ? "Desactivar gerencia" : "Activar gerencia",
            description: `Se ${gerencia.state ? "desactivara" : "activara"} la gerencia ${gerencia.name}.`,
            confirmLabel: gerencia.state ? "Desactivar" : "Activar"
          });

          if (!confirmed) return;

          toggleGerenciaState(gerenciaId);
        }
      }),
    [canUpdateGerencias, feedback, gerencias, toggleGerenciaState]
  );

  const areaColumns = useMemo(
    () =>
      createAreaColumns({
        canManage: canUpdateAreas,
        onEdit: (areaId) => {
          const area = areas.find((item) => item.id === areaId);
          if (!area) return;

          setEditingAreaId(areaId);
          setEditingAreaForm({
            name: area.name,
            gerenciaId: String(area.gerencia.id)
          });
        },
        onToggleState: async (areaId) => {
          const area = areas.find((item) => item.id === areaId);
          if (!area) return;

          const confirmed = await feedback.confirm({
            variant: area.state ? "danger" : "primary",
            title: area.state ? "Desactivar area" : "Activar area",
            description: `Se ${area.state ? "desactivara" : "activara"} el area ${area.name}.`,
            confirmLabel: area.state ? "Desactivar" : "Activar"
          });

          if (!confirmed) return;

          toggleAreaState(areaId);
        }
      }),
    [areas, canUpdateAreas, feedback, toggleAreaState]
  );

  const cargoColumns = useMemo(
    () =>
      createCargoColumns({
        canManage: canUpdateCargos,
        onEdit: (cargoId) => {
          const cargo = cargos.find((item) => item.id === cargoId);
          if (!cargo) return;

          setEditingCargoId(cargoId);
          setEditingCargoForm({
            name: cargo.name,
            description: cargo.description ?? "",
            areaId: String(cargo.area.id)
          });
        },
        onToggleState: async (cargoId) => {
          const cargo = cargos.find((item) => item.id === cargoId);
          if (!cargo) return;

          const confirmed = await feedback.confirm({
            variant: cargo.state ? "danger" : "primary",
            title: cargo.state ? "Desactivar cargo" : "Activar cargo",
            description: `Se ${cargo.state ? "desactivara" : "activara"} el cargo ${cargo.name}.`,
            confirmLabel: cargo.state ? "Desactivar" : "Activar"
          });

          if (!confirmed) return;

          toggleCargoState(cargoId);
        }
      }),
    [canUpdateCargos, cargos, feedback, toggleCargoState]
  );

  function closeGerenciaModal() {
    setEditingGerenciaId(null);
    setEditingGerenciaForm(defaultGerenciaForm);
  }

  function closeAreaModal() {
    setEditingAreaId(null);
    setEditingAreaForm(defaultAreaForm);
  }

  function closeCargoModal() {
    setEditingCargoId(null);
    setEditingCargoForm(defaultCargoForm);
  }

  function handleGerenciaUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingGerenciaId) return;

    updateGerencia(editingGerenciaId, editingGerenciaForm);
    closeGerenciaModal();
  }

  function handleAreaUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingAreaId || !editingAreaForm.gerenciaId) return;

    updateArea(editingAreaId, {
      name: editingAreaForm.name,
      gerenciaId: Number(editingAreaForm.gerenciaId)
    });
    closeAreaModal();
  }

  function handleCargoUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingCargoId || !editingCargoForm.areaId) return;

    updateCargo(editingCargoId, {
      name: editingCargoForm.name,
      description: editingCargoForm.description,
      areaId: Number(editingCargoForm.areaId)
    });
    closeCargoModal();
  }

  return (
    <>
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
            loading={dataLoading}
            columns={gerenciaColumns}
            rows={gerencias}
            rowKey={(gerencia) => gerencia.id}
            search={gerenciasSearchConfig}
            initialPageSize={5}
            emptyMessage="No hay gerencias para los filtros seleccionados."
          />

          {canCreateGerencias ? (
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
            loading={dataLoading}
            columns={areaColumns}
            rows={areas}
            rowKey={(area) => area.id}
            search={areasSearchConfig}
            filters={areasFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay areas para los filtros seleccionados."
          />

          {canCreateAreas ? (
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
            loading={dataLoading}
            columns={cargoColumns}
            rows={cargos}
            rowKey={(cargo) => cargo.id}
            search={cargosSearchConfig}
            filters={cargosFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay cargos para los filtros seleccionados."
          />

          {canCreateCargos ? (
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

      {editingGerenciaId ? (
        <GerenciaFormModal
          form={editingGerenciaForm}
          title="Editar gerencia"
          submitLabel="Guardar cambios"
          onChange={setEditingGerenciaForm}
          onClose={closeGerenciaModal}
          onSubmit={handleGerenciaUpdate}
        />
      ) : null}

      {editingAreaId ? (
        <AreaFormModal
          form={editingAreaForm}
          gerencias={gerencias}
          title="Editar area"
          submitLabel="Guardar cambios"
          onChange={setEditingAreaForm}
          onClose={closeAreaModal}
          onSubmit={handleAreaUpdate}
        />
      ) : null}

      {editingCargoId ? (
        <CargoFormModal
          form={editingCargoForm}
          areas={areas}
          title="Editar cargo"
          submitLabel="Guardar cambios"
          onChange={setEditingCargoForm}
          onClose={closeCargoModal}
          onSubmit={handleCargoUpdate}
        />
      ) : null}
    </>
  );
}
