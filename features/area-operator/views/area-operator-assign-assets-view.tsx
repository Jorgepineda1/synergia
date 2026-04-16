"use client";

import { useState } from "react";
import { Panel } from "@/components/ui/panel";
import { Field } from "@/components/ui/field";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { AssignAssetPayload } from "@/lib/types/area-operator";

export function AreaOperatorAssignAssetsView() {
  const { employees, fetchRequests } = useAreaOperatorModuleContext();
  const { authHeader } = useAuthSession();
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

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

  // Mock assets - en producción vendrían de un servicio
  const mockAssets = [
    { id: "1", nombre: "Laptop Dell", tipo: "Electrónica" },
    { id: "2", nombre: "Monitor 27\"", tipo: "Electrónica" },
    { id: "3", nombre: "Teclado Mecánico", tipo: "Periféricos" },
    { id: "4", nombre: "Mouse Inalámbrico", tipo: "Periféricos" },
    { id: "5", nombre: "Monitor Secundario", tipo: "Electrónica" },
    { id: "6", nombre: "Webcam Full HD", tipo: "Periféricos" },
    { id: "7", nombre: "Audífonos", tipo: "Periféricos" },
    { id: "8", nombre: "Hub USB-C", tipo: "Periféricos" }
  ];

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
              {mockAssets.map((asset) => (
                <label
                  key={asset.id}
                  className="flex items-center gap-3 p-2 hover:bg-brand-primary/5 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    value={asset.id}
                    checked={selectedAssets.includes(asset.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedAssets([...selectedAssets, asset.id]);
                      } else {
                        setSelectedAssets(selectedAssets.filter(id => id !== asset.id));
                      }
                    }}
                    disabled={loading}
                    className="w-4 h-4"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink">{asset.nombre}</p>
                    <p className="text-xs text-brand-gray">{asset.tipo}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleAssignAssets}
              disabled={loading || !selectedEmployeeId || selectedAssets.length === 0}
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
            {mockAssets
              .filter(a => selectedAssets.includes(a.id))
              .map((asset) => (
                <div
                  key={asset.id}
                  className="flex justify-between items-center p-3 bg-brand-primary/5 rounded-lg"
                >
                  <span className="text-sm font-medium text-ink">{asset.nombre}</span>
                  <span className="text-xs text-brand-gray">{asset.tipo}</span>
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
