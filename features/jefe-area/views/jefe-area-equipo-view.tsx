"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import { DataTable } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";
import type { Employee } from "@/lib/types/employee";

const columns: DataTableColumn<Employee>[] = [
  {
    id: "nombre",
    header: "Nombre",
    cell: (e) => e.nombre
  },
  {
    id: "doc",
    header: "Documento",
    cell: (e) => e.numero_documento
  },
  {
    id: "email",
    header: "Correo",
    cell: (e) => e.email
  },
  {
    id: "cargo",
    header: "Cargo",
    cell: (e) => e.cargo?.name ?? "—"
  },
  {
    id: "area",
    header: "Área",
    cell: (e) => e.cargo?.area?.name ?? "—"
  },
  {
    id: "gerencia",
    header: "Gerencia",
    cell: (e) => e.cargo?.area?.gerencia?.name ?? "—"
  }
];

export function JefeAreaEquipoView() {
  const { subordinados, subordinadosLoading, fetchSubordinados } =
    useJefeAreaModuleContext();

  return (
    <section className="grid gap-6">
      <Panel
        title="Colaboradores a tu cargo"
        right={
          <button
            type="button"
            onClick={() => void fetchSubordinados()}
            className="rounded-2xl border border-brand-primary/20 px-4 py-2 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary/5"
          >
            Actualizar
          </button>
        }
      >
        <p className="text-sm text-brand-gray">
          Lista basada en la estructura organizacional: solo aparecen empleados
          cuyo jefe inmediato eres tú.
        </p>
        <div className="mt-4">
          <PillBadge
            label={`${subordinados.length} persona${
              subordinados.length === 1 ? "" : "s"
            }`}
          />
        </div>
      </Panel>

      <Panel title="Detalle">
        <DataTable
          columns={columns}
          rows={subordinados}
          rowKey={(e) => e.id}
          loading={subordinadosLoading}
          emptyMessage="No tienes colaboradores asignados como jefe inmediato."
        />
      </Panel>
    </section>
  );
}
