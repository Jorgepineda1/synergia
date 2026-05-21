"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { AreaOperatorBackNav } from "@/features/area-operator/components/area-operator-back-nav";
import { Panel } from "@/components/ui/panel";
import { useAreaOperatorModuleContext } from "@/features/area-operator/area-operator-module-provider";
import { SolicitudHistorialView } from "@/features/area-operator/views/solicitud-historial-view";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type {
  AreaOperatorEmployee,
  AreaOperatorRequest,
  AreaOperatorRequestItem
} from "@/lib/types/area-operator";
import type { SolicitudEstado } from "@/lib/types/solicitud";
import {
  allowedSolicitudTransitions,
  labelSolicitudEstado,
} from "@/lib/types/solicitud";

export default function SolicitudDetallePage() {
  const params = useParams();
  const solicitudId = parseInt(params.id as string);
  const { authHeader } = useAuthSession();
  const { updateRequestState, fetchRequests, bumpAssetsVersion } = useAreaOperatorModuleContext();

  const [solicitud, setSolicitud] = useState<AreaOperatorRequest | null>(null);
  const [items, setItems] = useState<AreaOperatorRequestItem[]>([]);
  const [itemsDelivery, setItemsDelivery] = useState<Record<number, { serial: string; entregar: boolean }>>({});
  const [employees, setEmployees] = useState<AreaOperatorEmployee[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isEmployeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | "">("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [observacion, setObservacion] = useState("");
  const [historyVersion, setHistoryVersion] = useState(0);

  useEffect(() => {
    const fetchSolicitud = async () => {
      if (!authHeader) return;

      setLoading(true);
      setError(null);
      try {
        const data = await areaOperatorService.getAreaRequest(authHeader, solicitudId);
        setSolicitud(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar la solicitud");
      } finally {
        setLoading(false);
      }
    };

    if (solicitudId) {
      fetchSolicitud();
    }
  }, [solicitudId, authHeader]);

  useEffect(() => {
    const fetchItems = async () => {
      if (!authHeader) return;

      setItemsLoading(true);
      try {
        const data = await areaOperatorService.listAreaRequestItems(authHeader, solicitudId);
        setItems(data);
        // initialize delivery state for items (not entregar by default; serial empty)
        const map: Record<number, { serial: string; entregar: boolean }> = {};
        data.forEach((it: any) => {
          map[it.id] = { serial: "", entregar: false };
        });
        setItemsDelivery(map);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar los ítems de la solicitud");
      } finally {
        setItemsLoading(false);
      }
    };

    if (solicitudId) {
      void fetchItems();
    }
  }, [solicitudId, authHeader, historyVersion]);

  useEffect(() => {
    const fetchEmployees = async () => {
      if (!isEmployeeModalOpen || !authHeader) return;
      setEmployeesLoading(true);
      try {
        const response = await areaOperatorService.listAreaEmployees(authHeader);
        setEmployees(response.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar empleados");
      } finally {
        setEmployeesLoading(false);
      }
    };

    void fetchEmployees();
  }, [isEmployeeModalOpen, authHeader]);

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      case "en_proceso":
      return "bg-blue-100 text-blue-800";
      case "entregado":
        return "bg-emerald-100 text-emerald-800";
      case "completada":
        return "bg-green-100 text-green-800";
      case "rechazada":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "No registrada";
    try {
      return new Date(dateString).toLocaleString("es-ES", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const hasMissingSerials = () => {
    return items.some((item) => {
      const delivery = itemsDelivery[item.id];
      return delivery?.entregar && item.item?.requiere_serial && !delivery?.serial?.trim();
    });
  };

  async function handleUpdateEstado(estado: SolicitudEstado) {
    const isEntregado = estado === "entregado";
    if (isEntregado) {
      setError(null);
      setSelectedEmployeeId(solicitud?.usuario_id ?? "");
      setEmployeeModalOpen(true);
      return;
    }

    setUpdating(true);
    setError(null);
    setNotice(null);

    try {
      const updated = await updateRequestState(solicitudId, {
        estado,
        observacion: observacion.trim() || null
      });
      if (updated) {
        setSolicitud(updated);
      } else if (authHeader) {
        setSolicitud(await areaOperatorService.getAreaRequest(authHeader, solicitudId));
      }
      setObservacion("");
      setHistoryVersion((previous) => previous + 1);
      await fetchRequests();
      // Refresh assets view when estado changes (especially en_proceso creates new activos)
      bumpAssetsVersion();
      setNotice(
        isEntregado
          ? "Solicitud marcada como entregada. Si era la última pendiente, el onboarding se cerrará automáticamente."
          : "Estado de la solicitud actualizado."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la solicitud");
    } finally {
      setUpdating(false);
    }
  }

  async function handleConfirmEntregar() {
    if (!selectedEmployeeId) {
      setError("Selecciona un empleado para marcar la solicitud como entregada.");
      return;
    }

    setUpdating(true);
    setError(null);
    setNotice(null);

    try {
      // Validate serials: if item requires serial, serial must be provided
      const activosPayload = Object.entries(itemsDelivery)
        .map(([key, val]) => ({
          solicitud_item_id: parseInt(key, 10),
          serial: val.serial.trim() || null,
          entregar: !!val.entregar,
        }))
        .filter((a) => a.entregar);

      // verify required serials present
      for (const p of activosPayload) {
        const itemRow = items.find((it) => it.id === p.solicitud_item_id);
        if (itemRow?.item?.requiere_serial && (!p.serial || p.serial.trim() === "")) {
          setError("Debes ingresar el serial para todos los ítems que lo requieren antes de entregar.");
          setUpdating(false);
          return;
        }
      }

      const updated = await updateRequestState(solicitudId, {
        estado: "entregado",
        observacion: observacion.trim() || null,
        usuario_id: selectedEmployeeId,
        activos: activosPayload,
      });
      if (updated) {
        setSolicitud(updated);
      } else if (authHeader) {
        setSolicitud(await areaOperatorService.getAreaRequest(authHeader, solicitudId));
      }
      setEmployeeModalOpen(false);
      setSelectedEmployeeId("");
      setObservacion("");
      setHistoryVersion((previous) => previous + 1);
      await fetchRequests();
      // Signal assets list to refresh
      try { bumpAssetsVersion(); } catch {}
      setNotice("Solicitud marcada como entregada. Si era la última pendiente, el onboarding se cerrará automáticamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar la solicitud");
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <AreaOperatorBackNav />
          <h1 className="text-2xl font-bold text-gray-900">Cargando solicitud...</h1>
        </div>
        <Panel title="Detalle de solicitud">
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Cargando detalles de la solicitud...</div>
          </div>
        </Panel>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <AreaOperatorBackNav />
        </div>
        <Panel title="Detalle de solicitud">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </Panel>
      </div>
    );
  }

  if (!solicitud) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <AreaOperatorBackNav />
        </div>
        <Panel title="Detalle de solicitud">
          <div className="text-center py-12">
            <p className="text-sm text-gray-500">Solicitud no encontrada</p>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="mb-4">
            <AreaOperatorBackNav />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{solicitud.codigo}</h1>
          {solicitud.empleado_nombre || solicitud.area_nombre || solicitud.area?.name ? (
            <p className="mt-1 text-sm text-gray-600">
              {[solicitud.empleado_nombre, solicitud.area_nombre ?? solicitud.area?.name]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
        </div>
        <div className={`shrink-0 px-4 py-2 rounded-lg font-medium text-sm ${getEstadoBadgeColor(solicitud.estado)}`}>
          {labelSolicitudEstado(solicitud.estado)}
        </div>
      </div>

      {notice ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm text-emerald-800">{notice}</p>
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      ) : null}

      {/* Información General */}
      <Panel title="Información General">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {solicitud.empleado_nombre ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Colaborador</label>
              <p className="text-sm text-gray-900">{solicitud.empleado_nombre}</p>
            </div>
          ) : null}
          {solicitud.area_nombre || solicitud.area?.name ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Área</label>
              <p className="text-sm text-gray-900">
                {solicitud.area_nombre ?? solicitud.area?.name}
              </p>
            </div>
          ) : null}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <p className="text-sm text-gray-900">
              {solicitud.descripcion || "Sin descripción"}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getEstadoBadgeColor(solicitud.estado)}`}>
              {labelSolicitudEstado(solicitud.estado)}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Creación</label>
            <p className="text-sm text-gray-900">{formatDate(solicitud.fecha_creacion)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Última Actualización</label>
            <p className="text-sm text-gray-900">
              {formatDate(solicitud.fecha_actualizacion)}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha límite</label>
            <p className="text-sm text-gray-900">{formatDate(solicitud.fecha_limite)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de entrega</label>
            <p className="text-sm text-gray-900">{formatDate(solicitud.fecha_entrega)}</p>
          </div>
        </div>
      </Panel>

      <Panel title="Activos">
        {itemsLoading ? (
          <div className="text-center py-10 text-sm text-gray-500">Cargando ítems...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-10 text-sm text-gray-500">No se encontraron ítems para esta solicitud.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 font-semibold text-gray-700">Ítem</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Cantidad</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Fecha límite</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Fecha entrega</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Estado</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Observaciones</th>
                  <th className="px-4 py-3 font-semibold text-gray-700">Serial</th>
                  <th className="px-4 py-3 font-semibold text-gray-700 text-center">Entregar</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const delivery = itemsDelivery[item.id] ?? { serial: "", entregar: false };
                  const entregar = delivery.entregar;
                  const requiereSerial = Boolean(item.item?.requiere_serial);
                  const serialRequired = entregar && requiereSerial;
                  const serialInvalid = serialRequired && !delivery.serial.trim();

                  return (
                    <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{item.item?.nombre || "-"}</td>
                      <td className="px-4 py-3 text-gray-600">{item.cantidad_solicitada}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(item.fecha_limite)}</td>
                      <td className="px-4 py-3 text-gray-600">{formatDate(item.fecha_entrega)}</td>
                      <td className="px-4 py-3 text-gray-900">{labelSolicitudEstado(item.estado)}</td>
                      <td className="px-4 py-3 text-gray-600">{item.observaciones || "-"}</td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder={entregar ? (requiereSerial ? "Serial *" : "Serial") : "Serial"}
                          value={delivery.serial}
                          disabled={!entregar}
                          onChange={(event) =>
                            setItemsDelivery((prev) => ({
                              ...prev,
                              [item.id]: {
                                entregar: prev[item.id]?.entregar ?? false,
                                serial: event.target.value,
                              },
                            }))
                          }
                          aria-invalid={serialInvalid}
                          aria-required={serialRequired}
                          className={`w-full max-w-[11rem] rounded-md border px-2 py-1.5 text-sm disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 ${
                            serialInvalid
                              ? "border-red-500 bg-red-50"
                              : "border-gray-300"
                          }`}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <label className="inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-medium text-gray-700">
                          <input
                            type="checkbox"
                            checked={entregar}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              setItemsDelivery((prev) => ({
                                ...prev,
                                [item.id]: {
                                  entregar: checked,
                                  serial: prev[item.id]?.serial ?? "",
                                },
                              }));
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
                          />
                          Entregar
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Panel title="Gestión de estado">
        {allowedSolicitudTransitions(solicitud.estado).length ? (
          <div className="grid gap-4">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-gray-700">Observación del cambio</span>
              <textarea
                value={observacion}
                onChange={(event) => setObservacion(event.target.value)}
                rows={3}
                placeholder="Ej. Se inició la gestión o entrega completada"
                className="surface-input min-h-[92px] rounded-2xl border px-4 py-3 outline-none transition focus:border-brand-primary"
              />
            </label>
            <div className="flex flex-wrap gap-3">
              {allowedSolicitudTransitions(solicitud.estado).map((estado) => (
                <button
                  key={estado}
                  type="button"
                  disabled={updating}
                  onClick={() => void handleUpdateEstado(estado)}
                  className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  Pasar a {labelSolicitudEstado(estado)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-brand-gray">
            Esta solicitud no tiene transiciones pendientes desde su estado actual.
          </p>
        )}
      </Panel>

      {/* Historial de Cambios */}
      <SolicitudHistorialView
        key={`${solicitud.id}-${historyVersion}`}
        solicitudId={solicitud.id}
      />

      {isEmployeeModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Seleccionar empleado</h2>
                <p className="text-sm text-gray-500">
                  Elige el empleado al que se entregará esta solicitud.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmployeeModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Empleado
                </label>
                <select
                  value={selectedEmployeeId}
                  onChange={(event) => setSelectedEmployeeId(event.target.value === "" ? "" : parseInt(event.target.value, 10))}
                  className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-brand-primary"
                >
                  <option value="">-- Selecciona un empleado --</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.nombre} {employee.email ? `(${employee.email})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {employeesLoading ? (
                <div className="text-sm text-gray-500">Cargando empleados...</div>
              ) : employees.length === 0 ? (
                <div className="text-sm text-gray-500">No se encontraron empleados para tu área.</div>
              ) : null}

              <div className="flex flex-wrap gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEmployeeModalOpen(false)}
                  disabled={updating}
                  className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmEntregar()}
                  disabled={updating || employeesLoading || hasMissingSerials()}
                  title={hasMissingSerials() ? "Completa los seriales requeridos" : ""}
                  className="rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  {updating ? "Guardando..." : "Confirmar entrega"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
