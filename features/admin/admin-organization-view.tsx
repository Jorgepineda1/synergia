"use client";

import { useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import {
  areasFiltersConfig,
  areasSearchConfig,
  cargosFiltersConfig,
  cargosSearchConfig,
  gerenciasSearchConfig
} from "@/lib/table-configs/admin/organization-table";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";

type OrgSection = "gerencias" | "areas" | "cargos";

const sections: Array<{
  id: OrgSection;
  label: string;
  description: string;
}> = [
  {
    id: "gerencias",
    label: "Gerencias",
    description: "Base organizacional y agrupación principal"
  },
  {
    id: "areas",
    label: "Áreas",
    description: "Segmentación operativa por gerencia"
  },
  {
    id: "cargos",
    label: "Cargos",
    description: "Posiciones disponibles para asignación"
  }
];

export function AdminOrganizationView() {
  const {
    areas,
    cargos,
    canManage,
    createArea,
    createCargo,
    createGerencia,
    deactivateArea,
    deactivateCargo,
    deactivateGerencia,
    gerencias
  } = useAdminModuleContext();
  const [activeSection, setActiveSection] = useState<OrgSection>("gerencias");
  const [gerenciaForm, setGerenciaForm] = useState({ name: "", description: "" });
  const [areaForm, setAreaForm] = useState({ name: "", gerenciaId: "" });
  const [cargoForm, setCargoForm] = useState({
    name: "",
    description: "",
    areaId: ""
  });

  const gerenciaColumns: DataTableColumn<Gerencia>[] = [
    {
      id: "nombre",
      header: "Gerencia",
      cell: (gerencia) => <span className="font-semibold text-ink">{gerencia.name}</span>
    },
    {
      id: "descripcion",
      header: "Descripcion",
      cell: (gerencia) => gerencia.description ?? "Sin descripcion"
    },
    {
      id: "estado",
      header: "Estado",
      cell: (gerencia) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            gerencia.state
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {gerencia.state ? "Activa" : "Inactiva"}
        </span>
      )
    },
    {
      id: "accion",
      header: "Accion",
      className: "text-right",
      cell: (gerencia) =>
        canManage ? (
          <button
            type="button"
            onClick={() => deactivateGerencia(gerencia.id)}
            disabled={!gerencia.state}
            className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
          >
            Eliminar
          </button>
        ) : (
          <span className="text-xs text-brand.gray">Solo lectura</span>
        )
    }
  ];

  const areaColumns: DataTableColumn<Area>[] = [
    {
      id: "nombre",
      header: "Área",
      cell: (area) => <span className="font-semibold text-ink">{area.name}</span>
    },
    {
      id: "gerencia",
      header: "Gerencia",
      cell: (area) => area.gerencia.name
    },
    {
      id: "estado",
      header: "Estado",
      cell: (area) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            area.state ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {area.state ? "Activa" : "Inactiva"}
        </span>
      )
    },
    {
      id: "accion",
      header: "Accion",
      className: "text-right",
      cell: (area) =>
        canManage ? (
          <button
            type="button"
            onClick={() => deactivateArea(area.id)}
            disabled={!area.state}
            className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
          >
            Eliminar
          </button>
        ) : (
          <span className="text-xs text-brand.gray">Solo lectura</span>
        )
    }
  ];

  const cargoColumns: DataTableColumn<Cargo>[] = [
    {
      id: "nombre",
      header: "Cargo",
      cell: (cargo) => <span className="font-semibold text-ink">{cargo.name}</span>
    },
    {
      id: "area",
      header: "Área",
      cell: (cargo) => cargo.area.name
    },
    {
      id: "gerencia",
      header: "Gerencia",
      cell: (cargo) => cargo.area.gerencia.name
    },
    {
      id: "estado",
      header: "Estado",
      cell: (cargo) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            cargo.state ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {cargo.state ? "Activo" : "Inactivo"}
        </span>
      )
    },
    {
      id: "accion",
      header: "Accion",
      className: "text-right",
      cell: (cargo) =>
        canManage ? (
          <button
            type="button"
            onClick={() => deactivateCargo(cargo.id)}
            disabled={!cargo.state}
            className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
          >
            Eliminar
          </button>
        ) : (
          <span className="text-xs text-brand.gray">Solo lectura</span>
        )
    }
  ];

  return (
    <section className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        {sections.map((section) => {
          const counts = {
            gerencias: gerencias.length,
            areas: areas.length,
            cargos: cargos.length
          };
          const isActive = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
                className={`rounded-[1.75rem] border p-5 text-left transition ${
                isActive
                  ? "border-brand.primary/25 bg-brand.primary text-white shadow-[0_18px_40px_-28px_rgba(20,68,108,0.95)]"
                  : "border-white/80 bg-white/80 hover:border-brand.primary/20 hover:bg-brand.primary/5"
              }`}
            >
              <p className={`text-xs font-semibold uppercase tracking-[0.24em] ${isActive ? "text-white" : "text-black"}`}>
                {section.label}
              </p>
              <p className={`mt-3 text-sm ${isActive ? "text-white/85" : "text-black"}`}>
                {section.description}
              </p>
              <p className={`mt-4 text-3xl font-semibold ${isActive ? "text-white" : "text-black"}`}>
                {counts[section.id]}
              </p>
            </button>
          );
        })}
      </div>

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

          {canManage ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                createGerencia(gerenciaForm);
                setGerenciaForm({ name: "", description: "" });
              }}
              className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4 md:grid-cols-[0.8fr_1.2fr_auto]"
            >
              <input
                value={gerenciaForm.name}
                onChange={(event) =>
                  setGerenciaForm((previous) => ({
                    ...previous,
                    name: event.target.value
                  }))
                }
                placeholder="Nombre de la gerencia"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
                required
              />
              <input
                value={gerenciaForm.description}
                onChange={(event) =>
                  setGerenciaForm((previous) => ({
                    ...previous,
                    description: event.target.value
                  }))
                }
                placeholder="Descripcion"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
              />
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
              >
                Agregar
              </button>
            </form>
          ) : null}
        </Panel>
      ) : null}

      {activeSection === "areas" ? (
        <Panel title="Áreas" right={<PillBadge label={`${areas.length} registradas`} />}>
          <DataTable
            columns={areaColumns}
            rows={areas}
            rowKey={(area) => area.id}
            search={areasSearchConfig}
            filters={areasFiltersConfig}
            initialPageSize={5}
            emptyMessage="No hay áreas para los filtros seleccionados."
          />

          {canManage ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                createArea({
                  name: areaForm.name,
                  gerenciaId: Number(areaForm.gerenciaId)
                });
                setAreaForm({ name: "", gerenciaId: "" });
              }}
              className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4 md:grid-cols-[1fr_1fr_auto]"
            >
              <input
                value={areaForm.name}
                onChange={(event) =>
                  setAreaForm((previous) => ({ ...previous, name: event.target.value }))
                }
                placeholder="Nombre del área"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
                required
              />
              <select
                value={areaForm.gerenciaId}
                onChange={(event) =>
                  setAreaForm((previous) => ({
                    ...previous,
                    gerenciaId: event.target.value
                  }))
                }
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
                required
              >
                <option value="">Selecciona una gerencia</option>
                {gerencias
                  .filter((gerencia) => gerencia.state)
                  .map((gerencia) => (
                    <option key={`area-gerencia-${gerencia.id}`} value={gerencia.id}>
                      {gerencia.name}
                    </option>
                  ))}
              </select>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
              >
                Agregar
              </button>
            </form>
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

          {canManage ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                createCargo({
                  name: cargoForm.name,
                  description: cargoForm.description,
                  areaId: Number(cargoForm.areaId)
                });
                setCargoForm({ name: "", description: "", areaId: "" });
              }}
              className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4 md:grid-cols-[0.8fr_1fr_1fr_auto]"
            >
              <input
                value={cargoForm.name}
                onChange={(event) =>
                  setCargoForm((previous) => ({ ...previous, name: event.target.value }))
                }
                placeholder="Nombre del cargo"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
                required
              />
              <input
                value={cargoForm.description}
                onChange={(event) =>
                  setCargoForm((previous) => ({
                    ...previous,
                    description: event.target.value
                  }))
                }
                placeholder="Descripcion"
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
              />
              <select
                value={cargoForm.areaId}
                onChange={(event) =>
                  setCargoForm((previous) => ({
                    ...previous,
                    areaId: event.target.value
                  }))
                }
                className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
                required
              >
                <option value="">Selecciona un área</option>
                {areas
                  .filter((area) => area.state)
                  .map((area) => (
                    <option key={`cargo-area-${area.id}`} value={area.id}>
                      {area.name} · {area.gerencia.name}
                    </option>
                  ))}
              </select>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
              >
                Agregar
              </button>
            </form>
          ) : null}
        </Panel>
      ) : null}
    </section>
  );
}
