"use client";

import { useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { ActivoSolicitud, AssignAssetPayload } from "@/lib/types/area-operator";

export function AreaOperatorAssignAssetsView() {
  const { employees, fetchRequests } = useAreaOperatorModuleContext();
  const { authHeader } = useAuthSession();
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [assets, setAssets] = useState<ActivoSolicitud[]>([]);
  const [assetsLoading, setAssetsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!authHeader) return;

    let cancelled = false;
    setAssetsLoading(true);
    void areaOperatorService
      .listAreaAssets(authHeader, "disponible")
      .then((response) => {
        if (!cancelled) setAssets(response.items);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setMessage({
            type: "error",
            text: err instanceof Error ? err.message : "Error al cargar activos"
          });
        }
      })
      .finally(() => {
        if (!cancelled) setAssetsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authHeader]);

  const selectedAssetRows = useMemo(
    () => assets.filter((asset) => selectedAssets.includes(String(asset.id))),
    [assets, selectedAssets]
  );

  const handleAssignAssets = async () => {
    if (!selectedEmployeeId || selectedAssets.length === 0 || !authHeader) {
      setMessage({ type: "error", text: "Selecciona un empleado y al menos un activo" });
      return;
    }

    setLoading(true);
    try {
      const payload: AssignAssetPayload = {
        empleado_id: parseInt(selectedEmployeeId),
        activos_ids: selectedAssets.map(id => parseInt(id))
      };

      const result = await areaOperatorService.assignActivos(authHeader, payload);
      
      setMessage({
        type: "success",
        text: `✓ ${result.activos_asignados} activos asignados exitosamente a ${result.empleado_id}`
      });
      
      setSelectedEmployeeId("");
      setSelectedAssets([]);
      const refreshedAssets = await areaOperatorService.listAreaAssets(authHeader, "disponible");
      setAssets(refreshedAssets.items);
      await fetchRequests();
      
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Error al asignar activos"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="grid gap-6">
      <Panel title="Asignación de Activos">
        <div className="grid gap-6 max-w-2xl">
          {message && (
            <div
              className={`p-4 rounded-lg text-sm font-medium ${
                message.type === "success"
                  ? "bg-green-50 text-green-800 border border-green-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {message.text}
            </div>
          )}

          <Field
            label="Selecciona un empleado"
            type="select"
            value={selectedEmployeeId}
            onChange={setSelectedEmployeeId}
            disabled={loading}
          >
            <option value="">-- Selecciona un empleado --</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.nombre} ({emp.email})
              </option>
            ))}
          </Field>

          <div>
            <label className="block text-sm font-medium text-ink mb-3">
              Activos disponibles
            </label>
            <div className="space-y-2 max-h-60 overflow-y-auto border border-brand-gray/20 rounded-lg p-3">
              {assetsLoading ? (
                <p className="px-2 py-3 text-sm text-brand-gray">Cargando activos...</p>
              ) : null}
              {!assetsLoading && assets.length === 0 ? (
                <p className="px-2 py-3 text-sm text-brand-gray">
                  No hay activos disponibles para asignar.
                </p>
              ) : null}
              {assets.map((asset) => (
                <label
                  key={asset.id}
                  className="flex items-center gap-3 p-2 hover:bg-brand-primary/5 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    value={asset.id}
                    checked={selectedAssets.includes(String(asset.id))}
                    onChange={(e) => {
                      const assetId = String(asset.id);
                      if (e.target.checked) {
                        setSelectedAssets([...selectedAssets, assetId]);
                      } else {
                        setSelectedAssets(selectedAssets.filter(id => id !== assetId));
                      }
                    }}
                    disabled={loading}
                    className="w-4 h-4"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink">{asset.activo?.item?.nombre || `Activo #${asset.activo_id}`}</p>
                    <p className="text-xs text-brand-gray">{asset.activo?.item?.area?.name || asset.activo?.estado || "Activo"}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleAssignAssets}
              disabled={loading || assetsLoading || !selectedEmployeeId || selectedAssets.length === 0}
              className="px-4 py-2 bg-brand-primary text-white rounded-lg font-medium hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Asignando..." : `Asignar ${selectedAssets.length} activo(s)`}
            </button>
            <button
              onClick={() => {
                setSelectedEmployeeId("");
                setSelectedAssets([]);
              }}
              disabled={loading}
              className="px-4 py-2 bg-brand-gray/10 text-ink rounded-lg font-medium hover:bg-brand-gray/20 disabled:opacity-50 transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      </Panel>

      <Panel title="Resumen de Activos Seleccionados">
        {selectedAssets.length > 0 ? (
          <div className="grid gap-2">
            {selectedAssetRows.map((asset) => (
              <div
                key={asset.id}
                className="flex justify-between items-center p-3 bg-brand-primary/5 rounded-lg"
              >
                <span className="text-sm font-medium text-ink">{asset.activo?.item?.nombre || `Activo #${asset.activo_id}`}</span>
                <span className="text-xs text-brand-gray">{asset.activo?.item?.area?.name || asset.activo?.estado || "Activo"}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-brand-gray italic">No has seleccionado activos aún</p>
        )}
      </Panel>
    </section>
  );
}
