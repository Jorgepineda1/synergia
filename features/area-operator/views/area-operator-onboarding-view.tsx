"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { StatusRow } from "@/components/ui/status-row";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import type { OnboardingProcess } from "@/lib/types/area-operator";

function getStateColor(estado: string) {
  switch (estado.toLowerCase()) {
    case "registrado":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "en_proceso":
      return "bg-yellow-50 text-yellow-700 border-yellow-200";
    case "cerrado":
      return "bg-green-50 text-green-700 border-green-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
}

function createOnboardingColumns(onUpdateStatus: (id: number, estado: string) => void) {
  return [
    {
      id: "codigo_proceso",
      header: "Código",
      cell: (item: OnboardingProcess) => item.codigo_proceso
    },
    {
      id: "empleado_id",
      header: "Empleado",
      cell: (item: OnboardingProcess) => item.empleado_id
    },
    {
      id: "fecha_ingreso",
      header: "Fecha Ingreso",
      cell: (item: OnboardingProcess) =>
        new Date(item.fecha_ingreso).toLocaleDateString()
    },
    {
      id: "estado",
      header: "Estado",
      cell: (item: OnboardingProcess) => (
        <StatusRow state={item.estado}>
          {item.estado.charAt(0).toUpperCase() + item.estado.slice(1).replace("_", " ")}
        </StatusRow>
      )
    },
    {
      id: "fecha_creacion",
      header: "Fecha Creación",
      cell: (item: OnboardingProcess) =>
        new Date(item.fecha_creacion).toLocaleDateString()
    },
    {
      id: "acciones",
      header: "Acciones",
      cell: (item: OnboardingProcess) => (
        <div className="flex gap-2">
          {item.estado === "registrado" && (
            <button
              onClick={() => onUpdateStatus(item.id, "en_proceso")}
              className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200 transition-colors"
            >
              Iniciar
            </button>
          )}
          {item.estado === "en_proceso" && (
            <button
              onClick={() => onUpdateStatus(item.id, "cerrado")}
              className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
            >
              Cerrar
            </button>
          )}
        </div>
      )
    }
  ];
}

export function AreaOperatorOnboardingView() {
  const { onboarding, onboardingLoading, fetchOnboarding, updateOnboarding } =
    useAreaOperatorModuleContext();
  const [estado, setEstado] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const columns = createOnboardingColumns((id, newEstado) => {
    setUpdatingId(id);
    updateOnboarding(id, newEstado)
      .then(() => {
        setUpdatingId(null);
      })
      .catch(() => {
        setUpdatingId(null);
      });
  });

  const onboardingStates = [
    { value: "", label: "Todos" },
    { value: "registrado", label: "Registrados" },
    { value: "en_proceso", label: "En proceso" },
    { value: "cerrado", label: "Cerrados" }
  ];

  useEffect(() => {
    fetchOnboarding(estado);
  }, [estado, fetchOnboarding]);

  const stats = {
    total: onboarding.length,
    registrados: onboarding.filter(o => o.estado === "registrado").length,
    enProceso: onboarding.filter(o => o.estado === "en_proceso").length,
    cerrados: onboarding.filter(o => o.estado === "cerrado").length
  };

  return (
    <section className="grid gap-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Panel
          title="Total"
          right={<span className="text-2xl font-bold text-brand-primary">{stats.total}</span>}
        >
          <p className="text-xs text-brand-gray">Procesos totales</p>
        </Panel>
        <Panel
          title="Registrados"
          right={
            <span className="text-2xl font-bold text-blue-600">{stats.registrados}</span>
          }
        >
          <p className="text-xs text-brand-gray">Pendientes de iniciar</p>
        </Panel>
        <Panel
          title="En Proceso"
          right={
            <span className="text-2xl font-bold text-yellow-600">{stats.enProceso}</span>
          }
        >
          <p className="text-xs text-brand-gray">En curso</p>
        </Panel>
        <Panel
          title="Cerrados"
          right={
            <span className="text-2xl font-bold text-green-600">{stats.cerrados}</span>
          }
        >
          <p className="text-xs text-brand-gray">Completados</p>
        </Panel>
      </div>

      {/* Main Table */}
      <Panel
        title="Procesos de Onboarding"
        right={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <PillBadge label={`${onboarding.length} procesos`} />
          </div>
        }
      >
        <div className="grid gap-4">
          <TableFilterDropdown
            value={estado}
            onChange={setEstado}
            options={onboardingStates}
            label="Estado"
          />
          <DataTable
            columns={columns}
            rows={onboarding}
            rowKey={(item) => item.id}
            loading={onboardingLoading || updatingId !== null}
          />
        </div>
      </Panel>
    </section>
  );
}
