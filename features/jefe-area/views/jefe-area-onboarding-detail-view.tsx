"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { StatusRow } from "@/components/ui/status-row";
import { OnboardingStepsTimeline } from "@/features/jefe-area/components/onboarding-steps-timeline";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";
import {
  allowedJefeOnboardingTransitions,
  labelProcesoOnboardingEstado,
  type JefeOnboardingEstado,
  type JefeOnboardingProcess,
  type TipoComputador
} from "@/lib/types/jefe-area";

const tipoOptions: { value: TipoComputador; label: string }[] = [
  { value: "portatil", label: "Portátil" },
  { value: "escritorio", label: "Escritorio" },
  { value: "no_aplica", label: "No aplica" }
];

export function JefeAreaOnboardingDetailView({ procesoId }: { procesoId: number }) {
  const {
    session,
    fetchProceso,
    saveEspecificaciones,
    fetchOnboarding,
    updateOnboardingEstado
  } = useJefeAreaModuleContext();
  const [proceso, setProceso] = useState<JefeOnboardingProcess | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [estadoUpdating, setEstadoUpdating] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [tipoComputador, setTipoComputador] =
    useState<TipoComputador>("no_aplica");
  const [software, setSoftware] = useState("");
  const [tallas, setTallas] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLocalError(null);
    void fetchProceso(procesoId)
      .then((data) => {
        if (cancelled) return;
        setProceso(data);
        const esp = data.especificacion_tecnica;
        if (esp) {
          setTipoComputador(esp.tipo_computador);
          setSoftware(esp.software_requerido ?? "");
          setTallas(esp.tallas_uniforme ?? "");
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setLocalError(e instanceof Error ? e.message : "Error al cargar");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [procesoId, fetchProceso]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!session.canEditEspecificacionesOnboarding) return;
    setSaving(true);
    setLocalError(null);
    setNotice(null);
    try {
      await saveEspecificaciones(procesoId, {
        tipo_computador: tipoComputador,
        software_requerido: software.trim() || null,
        tallas_uniforme: tallas.trim() || null
      });
      const next = await fetchProceso(procesoId);
      setProceso(next);
      void fetchOnboarding();
      setNotice("Especificaciones guardadas correctamente.");
    } catch (e: unknown) {
      setLocalError(e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  async function aplicarTransicion(nuevo: JefeOnboardingEstado) {
    if (!session.canEditEspecificacionesOnboarding) return;
    if (nuevo === "cerrado") {
      const ok = window.confirm(
        "¿Confirmas que el colaborador culminó el onboarding? El proceso quedará cerrado."
      );
      if (!ok) return;
    }
    setEstadoUpdating(true);
    setLocalError(null);
    setNotice(null);
    try {
      const next = await updateOnboardingEstado(procesoId, { estado: nuevo });
      setProceso(next);
      setNotice(
        nuevo === "cerrado"
          ? "Proceso cerrado: el colaborador culminó el onboarding."
          : "Etapa del proceso actualizada correctamente."
      );
    } catch (e: unknown) {
      setLocalError(
        e instanceof Error ? e.message : "No se pudo actualizar la etapa"
      );
    } finally {
      setEstadoUpdating(false);
    }
  }

  if (loading) {
    return (
      <Panel title="Cargando proceso">
        <p className="text-sm text-brand-gray">Obteniendo información...</p>
      </Panel>
    );
  }

  if (localError && !proceso) {
    return (
      <Panel title="Error">
        <p className="text-sm text-danger">{localError}</p>
        <Link
          href="/jefe-area/onboarding"
          className="mt-4 inline-block text-sm font-medium text-brand-primary hover:underline"
        >
          Volver al listado
        </Link>
      </Panel>
    );
  }

  if (!proceso) return null;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/jefe-area/onboarding"
          className="text-sm font-medium text-brand-primary hover:underline"
        >
          ← Volver a onboarding del equipo
        </Link>
      </div>

      {notice ? (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </p>
      ) : null}
      {localError ? (
        <p className="rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
          {localError}
        </p>
      ) : null}

      <Panel
        title={proceso.codigo_proceso}
        right={
          <StatusRow
            label="Estado"
            value={labelProcesoOnboardingEstado(proceso.estado)}
          />
        }
      >
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-brand-gray">Colaborador</dt>
            <dd className="font-medium text-ink">{proceso.empleado.nombre}</dd>
          </div>
          <div>
            <dt className="text-brand-gray">Documento</dt>
            <dd className="font-medium text-ink">
              {proceso.empleado.numero_documento}
            </dd>
          </div>
          <div>
            <dt className="text-brand-gray">Correo</dt>
            <dd className="font-medium text-ink">{proceso.empleado.email}</dd>
          </div>
          <div>
            <dt className="text-brand-gray">Cargo</dt>
            <dd className="font-medium text-ink">
              {proceso.empleado.cargo.name}
            </dd>
          </div>
          <div>
            <dt className="text-brand-gray">Fecha de ingreso</dt>
            <dd className="font-medium text-ink">
              {new Date(proceso.fecha_ingreso).toLocaleDateString()}
            </dd>
          </div>
        </dl>
      </Panel>

      <Panel title="Seguimiento del proceso">
        <p className="mb-4 text-sm text-brand-gray">
          Etapas según el estado del proceso: registro, gestión operativa y cierre.
        </p>
        {proceso.pasos_seguimiento?.length ? (
          <OnboardingStepsTimeline pasos={proceso.pasos_seguimiento} variant="full" />
        ) : (
          <p className="text-sm text-brand-gray">
            No se recibió el detalle de etapas. Asegúrate de usar la versión actual del
            API de jefe de área.
          </p>
        )}
      </Panel>

      <Panel title="Gestionar etapa del proceso">
        {!session.canEditEspecificacionesOnboarding ? (
          <p className="text-sm text-brand-gray">
            Para cambiar la etapa del onboarding necesitas el permiso{" "}
            <code className="rounded bg-black/5 px-1 text-xs">
              gestionar_onboarding
            </code>
            .
          </p>
        ) : proceso.estado === "cerrado" ? (
          <p className="text-sm text-brand-gray">
            Este proceso está <strong>cerrado</strong>: el colaborador culminó el
            onboarding. No hay más cambios de etapa permitidos.
          </p>
        ) : (
          <>
            <p className="mb-4 text-sm text-brand-gray">
              Registrado → en proceso (gestión activa) → cerrado (culminado). Solo
              se permiten los pasos siguientes según el estado actual.
            </p>
            <div className="flex flex-wrap gap-3">
              {allowedJefeOnboardingTransitions(proceso.estado).map((dest) => (
                <button
                  key={dest}
                  type="button"
                  disabled={estadoUpdating}
                  onClick={() => void aplicarTransicion(dest)}
                  className="rounded-2xl border border-black/10 bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand-primary hover:text-brand-primary disabled:opacity-50"
                >
                  {dest === "cerrado"
                    ? "Cerrar proceso (culminado)"
                    : `Pasar a: ${labelProcesoOnboardingEstado(dest)}`}
                </button>
              ))}
            </div>
          </>
        )}
      </Panel>

      <Panel title="Especificaciones técnicas (HU-7)">
        {!session.canEditEspecificacionesOnboarding ? (
          <p className="text-sm text-brand-gray">
            No tienes permiso para editar especificaciones. Si necesitas hacerlo,
            solicita el permiso{" "}
            <code className="rounded bg-black/5 px-1 text-xs">
              gestionar_onboarding
            </code>{" "}
            o contacta a administración.
          </p>
        ) : (
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">
                Tipo de computador
              </span>
              <select
                value={tipoComputador}
                onChange={(e) =>
                  setTipoComputador(e.target.value as TipoComputador)
                }
                className="surface-input h-[52px] w-full max-w-md rounded-2xl border px-4 outline-none transition focus:border-brand-primary"
              >
                {tipoOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">
                Software / licencias requeridas
              </span>
              <textarea
                value={software}
                onChange={(e) => setSoftware(e.target.value)}
                rows={4}
                placeholder="Ej. Office 365, VPN corporativa, IDE..."
                className="surface-input min-h-[120px] w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-brand-primary"
              />
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">
                Tallas (uniforme / EPP, si aplica)
              </span>
              <textarea
                value={tallas}
                onChange={(e) => setTallas(e.target.value)}
                rows={2}
                placeholder="Ej. Camisa M, pantalón 32, zapato 42..."
                className="surface-input min-h-[80px] w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-brand-primary"
              />
            </label>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-2xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
              >
                {saving ? "Guardando..." : "Guardar especificaciones"}
              </button>
            </div>
          </form>
        )}
      </Panel>
    </section>
  );
}
