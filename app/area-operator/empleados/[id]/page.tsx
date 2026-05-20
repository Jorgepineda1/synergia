"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Panel } from "@/components/ui/panel";
import { useAuthSession } from "@/hooks/use-auth-session";
import * as areaOperatorService from "@/lib/services/area-operator";
import type { AreaOperatorEmployee } from "@/lib/types/area-operator";

export default function AreaOperatorEmployeeDetailPage() {
  const params = useParams();
  const [employee, setEmployee] = useState<AreaOperatorEmployee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const session = useAuthSession();

  const empleadoId = Number(params.id);

  useEffect(() => {
    if (!session.authHeader) return;
    if (!empleadoId || Number.isNaN(empleadoId)) {
      setError("ID de empleado inválido.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    areaOperatorService
      .getAreaEmployee(session.authHeader, empleadoId)
      .then((data) => {
        setEmployee(data);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "No se pudo cargar el empleado.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [empleadoId, session.authHeader]);

  return (
    <section className="grid gap-6">
      <div>
        <Link
          href="/area-operator/empleados"
          className="text-sm font-medium text-brand-primary hover:underline"
        >
          ← Volver a empleados del área
        </Link>
      </div>

      <Panel title="Detalle de empleado">
        {loading ? (
          <p className="text-sm text-brand-gray">Cargando información...</p>
        ) : error ? (
          <p className="text-sm text-danger">{error}</p>
        ) : employee ? (
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-brand-gray">Nombre</dt>
              <dd className="font-medium text-ink">{employee.nombre}</dd>
            </div>
            <div>
              <dt className="text-brand-gray">Email</dt>
              <dd className="font-medium text-ink">{employee.email}</dd>
            </div>
            <div>
              <dt className="text-brand-gray">Documento</dt>
              <dd className="font-medium text-ink">{employee.numero_documento}</dd>
            </div>
            <div>
              <dt className="text-brand-gray">Cargo</dt>
              <dd className="font-medium text-ink">{employee.cargo.name}</dd>
            </div>
            <div>
              <dt className="text-brand-gray">Jefe inmediato</dt>
              <dd className="font-medium text-ink">
                {employee.jefe?.nombre ?? "No asignado"}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-brand-gray">No se encontró información del empleado.</p>
        )}
      </Panel>
    </section>
  );
}
