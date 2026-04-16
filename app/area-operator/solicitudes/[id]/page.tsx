"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Panel } from "@/components/ui/panel";
import { SolicitudHistorialView } from "@/features/area-operator/views/solicitud-historial-view";
import * as areaOperatorService from "@/lib/services/area-operator";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { AreaOperatorRequest } from "@/lib/types/area-operator";

export default function SolicitudDetallePage() {
  const params = useParams();
  const router = useRouter();
  const solicitudId = parseInt(params.id as string);
  const { authHeader } = useAuthSession();

  const [solicitud, setSolicitud] = useState<AreaOperatorRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const getEstadoBadgeColor = (estado: string) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      case "en_proceso":
        return "bg-blue-100 text-blue-800";
      case "completada":
        return "bg-green-100 text-green-800";
      case "rechazada":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← Volver
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Cargando solicitud...</h1>
        </div>
        <Panel>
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
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← Volver
          </button>
        </div>
        <Panel>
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
          <button
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ← Volver
          </button>
        </div>
        <Panel>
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
      <div className="flex items-start justify-between">
        <div>
          <button
            onClick={() => router.back()}
            className="mb-4 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors inline-block"
          >
            ← Volver
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{solicitud.codigo}</h1>
          <p className="text-gray-600 mt-1">Detalle de la solicitud</p>
        </div>
        <div className={`px-4 py-2 rounded-lg font-medium text-sm ${getEstadoBadgeColor(solicitud.estado)}`}>
          {solicitud.estado.charAt(0).toUpperCase() + solicitud.estado.slice(1).replace("_", " ")}
        </div>
      </div>

      {/* Información General */}
      <Panel title="Información General">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <p className="text-sm text-gray-900">
              {solicitud.descripcion || "Sin descripción"}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <p className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getEstadoBadgeColor(solicitud.estado)}`}>
              {solicitud.estado.charAt(0).toUpperCase() + solicitud.estado.slice(1).replace("_", " ")}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Creación</label>
            <p className="text-sm text-gray-900">{formatDate(solicitud.fecha_creacion)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Última Actualización</label>
            <p className="text-sm text-gray-900">
              {solicitud.fecha_actualizacion ? formatDate(solicitud.fecha_actualizacion) : "No actualizada"}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ID de Usuario</label>
            <p className="text-sm text-gray-900">{solicitud.usuario_id}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Creado Por</label>
            <p className="text-sm text-gray-900">Usuario ID {solicitud.creado_por}</p>
          </div>
        </div>
      </Panel>

      {/* Historial de Cambios */}
      <SolicitudHistorialView solicitudId={solicitud.id} />
    </div>
  );
}
