"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DataTable } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { TableSearch } from "@/components/ui/table-search";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import type { AreaOperatorEmployee } from "@/lib/types/area-operator";

function createEmployeeColumns() {
  return [
    {
      id: "nombre",
      header: "Nombre",
      cell: (item: AreaOperatorEmployee) => item.nombre
    },
    {
      id: "email",
      header: "Email",
      cell: (item: AreaOperatorEmployee) => item.email
    },
    {
      id: "documento",
      header: "Documento",
      cell: (item: AreaOperatorEmployee) => item.numero_documento
    },
    {
      id: "cargo",
      header: "Cargo",
      cell: (item: AreaOperatorEmployee) => item.cargo.name
    },
    {
      id: "accion",
      header: "Acción",
      cell: (item: AreaOperatorEmployee) => (
        <Link
          href={`/area-operator/empleados/${item.id}`}
          className="text-brand-primary hover:underline text-sm font-medium"
        >
          Ver detalles
        </Link>
      )
    }
  ];
}

export function AreaOperatorEmployeesView() {
  const { employees, employeesLoading, fetchEmployees } = useAreaOperatorModuleContext();
  const [search, setSearch] = useState("");

  const columns = createEmployeeColumns();

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, fetchEmployees]);

  return (
    <section className="grid gap-6">
      <Panel
        title="Empleados del Área"
        right={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <PillBadge label={`${employees.length} empleados`} />
          </div>
        }
      >
        <div className="grid gap-4">
          <TableSearch
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, email o documento..."
          />
          <DataTable
            columns={columns}
            rows={employees}
            rowKey={(item) => item.id}
            loading={employeesLoading}
          />
        </div>
      </Panel>
    </section>
  );
}
