"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { TableSearch } from "@/components/ui/table-search";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { ActivoSolicitud } from "@/lib/types/area-operator";
import { setAreaOperatorReturnPath } from "@/lib/area-operator/navigation";
import { AssetDetailModal } from "./area-operator-asset-detail-modal";

export function AreaOperatorAssetsListView() {
  const pathname = usePathname();
  const { authHeader } = useAuthSession();
  const { assetsVersion, bumpAssetsVersion } = useAreaOperatorModuleContext();
  const [assets, setAssets] = useState<ActivoSolicitud[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState("all");
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [updatingAssetId, setUpdatingAssetId] = useState<number | null>(null);

  const assetStates = [
    { value: "entregado", label: "Entregados" },
    { value: "devuelto", label: "Devueltos" },
    { value: "contestado", label: "Contestados" },
    { value: "pendiente", label: "Pendientes" },
  ];

  useEffect(() => {
    setAreaOperatorReturnPath(pathname);
  }, [pathname]);

  useEffect(() => {
    const fetchAssets = async () => {
      if (!authHeader) return;

      setLoading(true);
      setError(null);
      try {
        const response = await areaOperatorService.listAreaAssets(
        authHeader,
        estado === "all" ? "" : estado
      );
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
  }, [estado, authHeader, assetsVersion]);

  const filteredAssets = assets.filter((asset) => {
    const searchValue = search.toLowerCase();
    const solicitudItemNames = asset.solicitud?.items
      ?.map((item) => item.item?.nombre)
      .filter(Boolean)
      .join(" ");
    return (
      asset.solicitud?.codigo?.toLowerCase().includes(searchValue) ||
      asset.solicitud?.descripcion?.toLowerCase().includes(searchValue) ||
      asset.activo?.item?.nombre?.toLowerCase().includes(searchValue) ||
      solicitudItemNames?.toLowerCase().includes(searchValue) ||
      asset.activo?.serial?.toLowerCase().includes(searchValue) ||
      asset.solicitud?.empleado_nombre?.toLowerCase().includes(searchValue) ||
      asset.solicitud?.area_nombre?.toLowerCase().includes(searchValue) ||
      asset.solicitud?.area?.name?.toLowerCase().includes(searchValue)
    );
  });

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado.toLowerCase()) {
      case "entregado":
        return "bg-green-100 text-green-800";
      case "devuelto":
        return "bg-indigo-100 text-indigo-800";
      case "contestado":
        return "bg-blue-100 text-blue-800";
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEstadoLabel = (estado: string) => {
    return estado.charAt(0).toUpperCase() + estado.slice(1);
  };

  const handleToggleAssetState = async (asset: ActivoSolicitud) => {
    if (!authHeader || asset.estado.toLowerCase() !== "entregado") return;

    setUpdatingAssetId(asset.id);
    setError(null);

    try {
      const today = new Date().toISOString().split("T")[0];
      await areaOperatorService.updateActivoSolicitud(authHeader, asset.id, {
        estado: "devuelto",
        fecha_devolucion: asset.fecha_devolucion || today,
      });
      bumpAssetsVersion();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar estado");
    } finally {
      setUpdatingAssetId(null);
    }
  };

  return (
    <section className="grid gap-6">
      <Panel
        title="Activo"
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
              placeholder="Buscar por nombre o serial..."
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

          {/* Assets Table */}
          {!loading && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Solicitud</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Empleado</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Área</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Ítem Solicitado</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Serial</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Fecha de Entrega</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Fecha de Devolución</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Estado</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAssets.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-sm text-gray-500">
                        No hay activos que coincidan con los criterios.
                      </td>
                    </tr>
                  ) : (
                    filteredAssets.map((asset) => {
                      const solicitud = asset.solicitud;
                      const empleadoNombre =
                        solicitud?.empleado_nombre ||
                        (solicitud?.onboarding_id ? "Colaborador sin nombre" : "-");
                      const areaNombre =
                        solicitud?.area_nombre ??
                        solicitud?.area?.name ??
                        asset.activo?.item?.area?.name ??
                        "-";

                      return (
                        <tr key={asset.id} className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">{solicitud?.codigo || "-"}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              {solicitud?.descripcion || "Sin descripción"}
                            </div>
                            {solicitud?.fecha_limite ? (
                              <div className="text-xs text-gray-400 mt-1">Límite: {new Date(solicitud.fecha_limite).toLocaleDateString()}</div>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-gray-600">{empleadoNombre}</td>
                              <td className="px-4 py-3 text-gray-600">{areaNombre}</td>
                          <td className="px-4 py-3 text-gray-900">
                            {asset.activo?.item?.nombre ||
                              asset.solicitud?.items
                                ?.map((item) => {
                                  const itemName = item.item?.nombre || "Ítem desconocido";
                                  return item.cantidad_solicitada
                                    ? `${itemName} (${item.cantidad_solicitada})`
                                    : itemName;
                                })
                                .filter(Boolean)
                                .join(", ") ||
                              "-"}
                          </td>
                          <td className="px-4 py-3 text-gray-600">{asset.activo?.serial || "-"}</td>
                          <td className="px-4 py-3 text-gray-600">{asset.fecha_entrega || "-"}</td>
                          <td className="px-4 py-3 text-gray-600">{asset.fecha_devolucion || "-"}</td>
                          <td className="px-4 py-3">
                            {asset.estado.toLowerCase() === "entregado" ? (
                              <button
                                onClick={() => handleToggleAssetState(asset)}
                                disabled={updatingAssetId === asset.id}
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getEstadoBadgeColor(asset.estado)} ${updatingAssetId === asset.id ? "opacity-60 cursor-not-allowed" : "hover:ring-2 hover:ring-brand-primary/30"}`}
                              >
                                {updatingAssetId === asset.id ? "Actualizando..." : "Marcar devuelto"}
                              </button>
                            ) : (
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getEstadoBadgeColor(asset.estado)}`}>
                                {getEstadoLabel(asset.estado)}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => setSelectedAssetId(asset.id)}
                              className="text-sm font-medium text-brand-primary hover:text-brand-primary/80"
                            >
                              Ver detalle
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Estadísticas */}
          {!loading && filteredAssets.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-200 grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.filter((a) => a.estado.toLowerCase() === "entregado").length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Entregados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {filteredAssets.filter((a) => a.estado.toLowerCase() === "devuelto").length}
                </div>
                <div className="text-xs text-gray-500 mt-1">Devueltos</div>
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

      {/* Asset Detail Modal */}
      {selectedAssetId !== null && (
        <AssetDetailModal
          activo_solicitud_id={selectedAssetId}
          isOpen={selectedAssetId !== null}
          onClose={() => setSelectedAssetId(null)}
          onSuccess={() => {
            setSelectedAssetId(null);
            bumpAssetsVersion();
          }}
        />
      )}
    </section>
  );
}
