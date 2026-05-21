"use client";

import { useEffect, useState } from "react";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import type { ActivoSolicitud } from "@/lib/types/area-operator";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";

interface AssetDetailModalProps {
  activo_solicitud_id: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AssetDetailModal({
  activo_solicitud_id,
  isOpen,
  onClose,
  onSuccess,
}: AssetDetailModalProps) {
  const { authHeader } = useAuthSession();
  const { bumpAssetsVersion } = useAreaOperatorModuleContext();
  const [asset, setAsset] = useState<ActivoSolicitud | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estado, setEstado] = useState("entregado");
  const [fechaDevolucion, setFechaDevolucion] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isOpen || !authHeader) return;

    const fetchAsset = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await areaOperatorService.getActivoSolicitud(authHeader, activo_solicitud_id);
        setAsset(data);
        setEstado(data.estado?.toLowerCase() || "entregado");
        setFechaDevolucion(data.fecha_devolucion || "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar detalle");
      } finally {
        setLoading(false);
      }
    };

    fetchAsset();
  }, [isOpen, activo_solicitud_id, authHeader]);

  const handleUpdate = async () => {
    if (!authHeader || !asset) return;

    setUpdating(true);
    setError(null);
    try {
      await areaOperatorService.updateActivoSolicitud(authHeader, activo_solicitud_id, {
        estado: estado.toLowerCase(),
        fecha_devolucion: fechaDevolucion || undefined,
      });

      bumpAssetsVersion();
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar");
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full mx-4">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900">Detalle de Activo</h2>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-500">Cargando...</p>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {!loading && asset && (
            <div className="space-y-4">
              {/* Asset Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">
                  {asset.activo?.item?.nombre || asset.solicitud?.items?.[0]?.item?.nombre || "Item"}
                </h3>
                <div className="text-sm text-gray-600 space-y-1">
                  {asset.activo?.serial ? (
                    <p>
                      <span className="font-medium">Serial:</span> {asset.activo.serial}
                    </p>
                  ) : asset.solicitud?.items?.[0]?.item?.nombre ? (
                    <p>
                      <span className="font-medium">Item solicitado:</span> {asset.solicitud.items[0].item.nombre}
                    </p>
                  ) : null}
                  {asset.activo?.estado && (
                    <p>
                      <span className="font-medium">Estado Activo:</span> {asset.activo.estado}
                    </p>
                  )}
                  {asset.fecha_entrega && (
                    <p>
                      <span className="font-medium">Fecha Entrega:</span> {asset.fecha_entrega}
                    </p>
                  )}
                  {asset.fecha_devolucion && (
                    <p>
                      <span className="font-medium">Fecha Devolución:</span> {asset.fecha_devolucion}
                    </p>
                  )}
                </div>
              </div>

              {/* Solicitud Info */}
              {asset.solicitud && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-1 text-sm">Información de Solicitud</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      <span className="font-medium">Código:</span> {asset.solicitud.codigo}
                    </p>
                    <p>
                      <span className="font-medium">Estado:</span> {asset.solicitud.estado}
                    </p>
                    {asset.solicitud.empleado_nombre ? (
                      <p>
                        <span className="font-medium">Colaborador:</span>{" "}
                        {asset.solicitud.empleado_nombre}
                      </p>
                    ) : null}
                    {(asset.solicitud.area_nombre || asset.solicitud.area?.name) && (
                      <p>
                        <span className="font-medium">Área:</span>{" "}
                        {asset.solicitud.area_nombre ?? asset.solicitud.area?.name}
                      </p>
                    )}
                  </div>

                  {asset.solicitud.items?.length ? (
                    <div className="mt-4">
                      <h5 className="font-medium text-gray-900 text-sm mb-2">Ítems solicitados</h5>
                      <ul className="space-y-2 text-sm text-gray-600">
                        {asset.solicitud.items.map((item) => (
                          <li key={item.id} className="rounded-md bg-white border border-gray-200 p-3">
                            <div className="font-medium text-gray-900">
                              {item.item?.nombre || "Ítem desconocido"}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Cantidad solicitada: {item.cantidad_solicitada}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Update Form */}
              <div className="space-y-3 border-t border-gray-200 pt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado de la solicitud
                  </label>
                  <select
                    value={estado}
                    onChange={(e) => setEstado(e.target.value.toLowerCase())}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                  >
                    <option value="entregado">Entregado</option>
                    <option value="devuelto">Devuelto</option>
                  </select>
                </div>

                {estado === "devuelto" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fecha de Devolución
                    </label>
                    <input
                      type="date"
                      value={fechaDevolucion}
                      onChange={(e) => setFechaDevolucion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancelar
          </button>
          {!loading && (
            <button
              onClick={handleUpdate}
              disabled={updating}
              className="px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:opacity-90 disabled:opacity-50"
            >
              {updating ? "Actualizando..." : "Guardar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
