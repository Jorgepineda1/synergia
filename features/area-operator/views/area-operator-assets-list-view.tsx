"use client";

import { useEffect, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { TableSearch } from "@/components/ui/table-search";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { AreaOperatorAsset } from "@/lib/types/area-operator";

export function AreaOperatorAssetsListView() {
  const { authHeader } = useAuthSession();
  const [assets, setAssets] = useState<AreaOperatorAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("");

  const assetStates = [
    { value: "", label: "Todos" },
    { value: "disponible", label: "Disponibles" },
    { value: "asignado", label: "Asignados" },
    { value: "reservado", label: "Reservados" },
    { value: "mantenimiento", label: "Mantenimiento" },
    { value: "descartado", label: "Descartados" }
  ];

  useEffect(() => {
    const fetchAssets = async () => {
      if (!authHeader) return;

      setLoading(true);
      setError(null);
      try {
        const response = await areaOperatorService.listAreaAssets(authHeader, estado);
        // El response es un Page object, necesitamos acceder a items
        setAssets(Array.isArray(response) ? response : response.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar activos");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchAssets();
    }, 300);

    return () => clearTimeout(timer);
  }, [estado, authHeader]);

  const filteredAssets = assets.filter((asset) =>
    asset.nombre.toLowerCase().includes(search.toLowerCase()) ||
    asset.tipo.toLowerCase().includes(search.toLowerCase())
  );

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "disponible":
        return "bg-green-50 border-green-200 text-green-800";
      case "asignado":
        return "bg-blue-50 border-blue-200 text-blue-800";
      case "reservado":
        return "bg-yellow-50 border-yellow-200 text-yellow-800";
      case "mantenimiento":
        return "bg-orange-50 border-orange-200 text-orange-800";
      case "descartado":
        return "bg-red-50 border-red-200 text-red-800";
      default:
        return "bg-gray-50 border-gray-200 text-gray-800";
    }
  };

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado) {
      case "disponible":
        return "bg-green-100 text-green-800";
      case "asignado":
        return "bg-blue-100 text-blue-800";
      case "reservado":
        return "bg-yellow-100 text-yellow-800";
      case "mantenimiento":
        return "bg-orange-100 text-orange-800";
      case "descartado":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEstadoLabel = (estado: string) => {
    return estado.charAt(0).toUpperCase() + estado.slice(1);
  };

  return (
    <section className="grid gap-6">
      <Panel
        title="Gestión de Activos"
        right={
          <div className="flex flex-wrap items-center justify-end gap-3">
            <PillBadge label={`${filteredAssets.length} activos`} />
          </div>
        }
      >
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid gap-4">
          {/* Filtros */}
          <div className="flex gap-3">
            <TableSearch
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nombre o tipo..."
            />
            <TableFilterDropdown
              value={estado}
              onChange={setEstado}
              options={assetStates}
              label="Estado"
            />
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <p className="text-sm text-gray-500">Cargando activos...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredAssets.length === 0 && (
            <div className="text-center py-12">
              <p className="text-sm text-gray-500">
                No hay activos que coincidan con los criterios
              </p>
            </div>
          )}

          {/* Assets Grid */}
          {!loading && filteredAssets.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.id}
                  className={`rounded-lg border-2 p-4 transition-all hover:shadow-md ${getEstadoColor(asset.estado)}`}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{asset.nombre}</h3>
                      <p className="text-xs text-gray-600 mt-1">{asset.tipo}</p>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-2 ${getEstadoBadgeColor(asset.estado)}`}>
                      {getEstadoLabel(asset.estado)}
                    </div>
                  </div>

                  {/* Descripción */}
                  <p className="text-xs text-gray-700 mb-4 line-clamp-2">
                    {asset.descripcion}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-current border-opacity-20">
                    <div className="text-xs text-gray-600">
                      ID: <span className="font-mono font-medium">{asset.id}</span>
                    </div>
                    {asset.estado === "disponible" && (
                      <button className="text-xs font-medium px-2 py-1 rounded bg-brand-primary text-white hover:opacity-90 transition-opacity">
                        Asignar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Estadísticas */}
          {!loading && filteredAssets.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200 grid grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.filter((a) => a.estado === "disponible").length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Disponibles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.filter((a) => a.estado === "asignado").length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Asignados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.filter((a) => a.estado === "reservado").length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Reservados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Total</div>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </section>
  );
}
