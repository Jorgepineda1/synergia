"use client";

import { useState, useEffect } from "react";
import { Panel } from "@/components/ui/panel";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { SolicitudHistorial } from "@/lib/types/area-operator";

export function SolicitudHistorialView({ solicitudId }: { solicitudId: number }) {
  const [historial, setHistorial] = useState<SolicitudHistorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { authHeader } = useAuthSession();

  useEffect(() => {
    const fetchHistorial = async () => {
      if (!authHeader) return;

      setLoading(true);
      setError(null);
      try {
        const data = await areaOperatorService.listSolicitudHistorial(
          authHeader,
          solicitudId
        );
        setHistorial(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar el historial");
      } finally {
        setLoading(false);
      }
    };

    fetchHistorial();
  }, [solicitudId, authHeader]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("es-ES", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "en_proceso":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "entregado":
        return "bg-emerald-100 text-emerald-800 border-emerald-300";
      case "completada":
        return "bg-green-100 text-green-800 border-green-300";
      case "rechazada":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getEstadoLabel = (estado: string) => {
    return estado.charAt(0).toUpperCase() + estado.slice(1).replace("_", " ");
  };

  if (loading) {
    return (
      <Panel title="Historial de Cambios">
        <div className="flex items-center justify-center py-8">
          <div className="text-sm text-gray-500">Cargando historial...</div>
        </div>
      </Panel>
    );
  }

  if (error) {
    return (
      <Panel title="Historial de Cambios">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      </Panel>
    );
  }

  if (historial.length === 0) {
    return (
      <Panel title="Historial de Cambios">
        <div className="text-center py-8">
          <p className="text-sm text-gray-500">Sin cambios registrados aún</p>
        </div>
      </Panel>
    );
  }

  return (
    <Panel title="Historial de Cambios">
      <div className="relative">
        {/* Línea vertical del timeline */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-brand-primary/20"></div>

        {/* Items del timeline */}
        <div className="space-y-6 pl-16">
          {historial.map((cambio, index) => (
            <div key={cambio.id} className="relative">
              {/* Punto del timeline */}
              <div className="absolute -left-11 top-2 w-4 h-4 rounded-full bg-brand-primary border-4 border-white"></div>

              {/* Contenido del cambio */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-brand-primary/30 transition-colors">
                {/* Encabezado con fecha y número */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Cambio #{historial.length - index}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(cambio.fecha_cambio)}
                  </span>
                </div>

                {/* Estados (anterior → nuevo) */}
                <div className="flex items-center gap-3 mb-3">
                  {/* Estado anterior */}
                  <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEstadoColor(cambio.estado_anterior)}`}>
                    {getEstadoLabel(cambio.estado_anterior)}
                  </div>

                  {/* Flecha */}
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>

                  {/* Estado nuevo */}
                  <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getEstadoColor(cambio.estado_nuevo)}`}>
                    {getEstadoLabel(cambio.estado_nuevo)}
                  </div>
                </div>

                {/* Usuario que realizó el cambio */}
                <div className="text-xs text-gray-600">
                  <span className="font-medium">Realizado por:</span> Usuario ID {cambio.usuario_id}
                </div>
                {cambio.observacion ? (
                  <p className="mt-2 text-sm text-gray-700">{cambio.observacion}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Estadísticas */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-brand-primary">{historial.length}</div>
            <div className="text-xs text-gray-500 mt-1">Cambios totales</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-700">
              {new Date(historial[0].fecha_cambio).toLocaleDateString("es-ES")}
            </div>
            <div className="text-xs text-gray-500 mt-1">Cambio más reciente</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-700">
              {new Date(historial[historial.length - 1].fecha_cambio).toLocaleDateString("es-ES")}
            </div>
            <div className="text-xs text-gray-500 mt-1">Primer cambio</div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
