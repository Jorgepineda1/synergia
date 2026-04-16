"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { DataTableColumn } from "@/components/ui/data-table";
import { DataTable } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { StatusRow } from "@/components/ui/status-row";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import { OnboardingStepsTimeline } from "@/features/jefe-area/components/onboarding-steps-timeline";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";
import {
  labelProcesoOnboardingEstado,
  type JefeOnboardingProcess
} from "@/lib/types/jefe-area";

function createColumns(): DataTableColumn<JefeOnboardingProcess>[] {
  return [
    {
      id: "codigo",
      header: "Código",
      cell: (row) => row.codigo_proceso
    },
    {
      id: "empleado",
      header: "Colaborador",
      cell: (row) => row.empleado.nombre
    },
    {
      id: "ingreso",
      header: "Fecha ingreso",
      cell: (row) => new Date(row.fecha_ingreso).toLocaleDateString()
    },
    {
      id: "estado",
      header: "Estado",
      cell: (row) => (
        <StatusRow
          label="Estado"
          value={labelProcesoOnboardingEstado(row.estado)}
        />
      )
    },
    {
      id: "pasos",
      header: "Etapas",
      cell: (row) =>
        row.pasos_seguimiento?.length ? (
          <OnboardingStepsTimeline
            pasos={row.pasos_seguimiento}
            variant="compact"
          />
        ) : (
          <span className="text-xs text-brand-gray">—</span>
        )
    },
    {
      id: "specs",
      header: "Especificaciones",
      cell: (row) =>
        row.especificacion_tecnica ? (
          <span className="text-brand-accent">Registradas</span>
        ) : (
          <span className="text-brand-gray">Pendientes</span>
        )
    },
    {
      id: "accion",
      header: "Acción",
      cell: (row) => (
        <Link
          href={`/jefe-area/onboarding/${row.id}`}
          className="text-sm font-medium text-brand-primary hover:underline"
        >
          Ver / completar
        </Link>
      )
    }
  ];
}

const estadoOptions = [
  { value: "registrado", label: "Registrado" },
  { value: "en_proceso", label: "En proceso" },
  { value: "cerrado", label: "Cerrado" }
];

export function JefeAreaOnboardingView() {
  const { onboarding, onboardingLoading, fetchOnboarding } =
    useJefeAreaModuleContext();
  const [estadoFilter, setEstadoFilter] = useState("all");

  useEffect(() => {
    void fetchOnboarding(estadoFilter === "all" ? undefined : estadoFilter);
  }, [estadoFilter, fetchOnboarding]);

  const columns = createColumns();

  return (
    <section className="grid gap-6">
      <Panel title="Onboarding de tu equipo">
        <p className="text-sm text-brand-gray">
          Solo ves procesos de ingreso de colaboradores que tienen a ti como jefe
          inmediato en la estructura organizacional.
        </p>
        <div className="mt-4 max-w-xs">
          <TableFilterDropdown
            label="Estado del proceso"
            value={estadoFilter}
            placeholder="Filtrar"
            options={estadoOptions}
            onChange={setEstadoFilter}
          />
        </div>
      </Panel>

      <Panel title="Listado">
        <DataTable
          columns={columns}
          rows={onboarding}
          rowKey={(row) => row.id}
          loading={onboardingLoading}
          emptyMessage="No hay procesos de onboarding para tu equipo."
        />
      </Panel>
    </section>
  );
}
