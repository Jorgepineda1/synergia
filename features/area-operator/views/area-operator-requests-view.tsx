"use client";

import { useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { TableSearch } from "@/components/ui/table-search";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import { StatusRow } from "@/components/ui/status-row";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import * as areaOperatorService from "@/lib/services/area-operator";
import type { AreaOperatorRequest } from "@/lib/types/area-operator";
import { setAreaOperatorReturnPath } from "@/lib/area-operator/navigation";
import { labelSolicitudEstado } from "@/lib/types/solicitud";

export function AreaOperatorRequestsView() {
  const router = useRouter();
  const pathname = usePathname();
  const session = useAuthSession();
  const { requests, requestsLoading, fetchRequests } = useAreaOperatorModuleContext();
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("");

  const requestStates = [
    { value: "", label: "Todos" },
    { value: "pendiente", label: "Pendientes" },
    { value: "en_proceso", label: "En proceso" },
    { value: "entregado", label: "Entregadas" },
    { value: "completada", label: "Completadas" },
    { value: "rechazada", label: "Rechazadas" }
  ];

  useEffect(() => {
    setAreaOperatorReturnPath(pathname);
  }, [pathname]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRequests(estado, search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, estado, fetchRequests]);

  const handleRowClick = (request: AreaOperatorRequest) => {
    setAreaOperatorReturnPath("/area-operator/solicitudes");
    router.push(`/area-operator/solicitudes/${request.id}`);
  };


  return (
    <section className="grid gap-6">
      <Panel
        title="Solicitudes del Área"
        right={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <PillBadge label={`${requests.length} solicitudes`} />
          </div>
        }
      >
        <div className="grid gap-4">
          <div className="flex gap-3">
            <TableSearch
              value={search}
              onChange={setSearch}
              placeholder="Buscar solicitudes..."
            />
            <TableFilterDropdown
              value={estado}
              onChange={setEstado}
              options={requestStates}
              label="Estado"
            />
          </div>
          <div className="space-y-2">
            {requests.map((request) => (
              <button
                key={request.id}
                onClick={() => handleRowClick(request)}
                className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-brand-primary hover:bg-brand-primary/5 transition-all duration-200 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-gray-900 group-hover:text-brand-primary">
                        {request.codigo}
                      </span>
                      <StatusRow
                        label="Estado"
                        value={labelSolicitudEstado(request.estado)}
                      />
                    </div>
                    {request.empleado_nombre || request.area_nombre || request.area?.name ? (
                      <p className="text-sm text-gray-600 mt-1">
                        {[request.empleado_nombre, request.area_nombre ?? request.area?.name]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                      {request.descripcion || "Sin descripción"}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span>Creado: {new Date(request.fecha_creacion).toLocaleDateString()}</span>
                      {request.fecha_limite ? (
                        <span>Límite: {new Date(request.fecha_limite).toLocaleDateString()}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <svg
                      className="w-5 h-5 text-gray-400 group-hover:text-brand-primary transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {requestsLoading && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">Cargando solicitudes...</p>
            </div>
          )}
          {!requestsLoading && requests.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">No hay solicitudes que coincidan con los criterios</p>
            </div>
          )}
        </div>
      </Panel>

    </section>
  );
}
