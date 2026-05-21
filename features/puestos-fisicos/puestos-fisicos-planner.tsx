"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Panel } from "@/components/ui/panel";
import { useFeedback } from "@/providers/feedback-provider";
import {
  assignPuestoFisico,
  fetchPlanoPiso,
  listColaboradoresPuesto
} from "@/lib/services/puestos-fisicos";
import type { ColaboradorPuesto, PuestoCelda } from "@/lib/types/puesto-fisico";

const SEDES = [1, 2, 3] as const;
const PISOS = [1, 2, 3] as const;
const REFRESH_MS = 12_000;

function puestoButtonClass(celda: PuestoCelda, selectedId: number | null) {
  if (selectedId === celda.activo_id) {
    return "border-brand-primary bg-brand-primary/15 ring-2 ring-brand-primary/40";
  }
  if (celda.disponible) {
    return "border-brand-accent/50 bg-brand-accent/10 hover:border-brand-accent hover:bg-brand-accent/20";
  }
  return "border-brand-gray/35 bg-brand-gray/10 cursor-not-allowed opacity-90";
}

type PuestosFisicosPlannerProps = {
  authHeader: string | null;
  canRead: boolean;
  canAssign: boolean;
  moduleLabel: string;
  title: string;
};

export function PuestosFisicosPlanner({
  authHeader,
  canRead,
  canAssign,
  moduleLabel,
  title
}: PuestosFisicosPlannerProps) {
  const [sede, setSede] = useState<(typeof SEDES)[number]>(1);
  const [piso, setPiso] = useState<(typeof PISOS)[number]>(1);
  const [plano, setPlano] = useState<Awaited<ReturnType<typeof fetchPlanoPiso>> | null>(null);
  const [colaboradores, setColaboradores] = useState<ColaboradorPuesto[]>([]);
  const [empleadoId, setEmpleadoId] = useState("");
  const [selectedActivoId, setSelectedActivoId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const userPickedSeatRef = useRef(false);
  const feedback = useFeedback();

  const loadColaboradores = useCallback(async () => {
    if (!authHeader || !canRead) return;
    try {
      const colaboradoresData = await listColaboradoresPuesto(authHeader);
      setColaboradores(colaboradoresData);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "No se pudo cargar la lista de colaboradores"
      );
    }
  }, [authHeader, canRead]);

  const loadPlano = useCallback(async () => {
    if (!authHeader || !canRead) return;
    try {
      const planoData = await fetchPlanoPiso(authHeader, sede, piso);
      setPlano(planoData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "No se pudo cargar el plano");
    }
  }, [authHeader, canRead, sede, piso]);

  const loadData = useCallback(
    async (options?: { silent?: boolean; loadingTitle?: string; loadingDescription?: string }) => {
      if (!authHeader || !canRead) return;
      setError(null);
      setLoading(true);

      const run = async () => {
        await Promise.all([loadPlano(), loadColaboradores()]);
      };

      try {
        if (options?.silent) {
          await run();
        } else {
          await feedback.withLoading(
            {
              title: options?.loadingTitle ?? "Cargando plano de puestos",
              description:
                options?.loadingDescription ?? `Sede ${sede} · Piso ${piso}`
            },
            run
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [authHeader, canRead, feedback, loadPlano, loadColaboradores, sede, piso]
  );

  const refreshSilently = useCallback(async () => {
    if (!authHeader || !canRead) return;
    await Promise.all([loadPlano(), loadColaboradores()]);
  }, [authHeader, canRead, loadPlano, loadColaboradores]);

  useEffect(() => {
    if (!authHeader || !canRead) return;
    void loadData();
  }, [authHeader, canRead, sede, piso, loadData]);

  useEffect(() => {
    if (!authHeader || !canRead) return;
    const timer = window.setInterval(() => {
      void refreshSilently();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [authHeader, canRead, refreshSilently]);

  const empleadoSeleccionado = useMemo(
    () => colaboradores.find((row) => String(row.empleado_id) === empleadoId) ?? null,
    [colaboradores, empleadoId]
  );

  useEffect(() => {
    if (!empleadoId) {
      setSelectedActivoId(null);
      userPickedSeatRef.current = false;
      return;
    }
    if (userPickedSeatRef.current) return;

    const row = colaboradores.find((c) => String(c.empleado_id) === empleadoId);
    const assignedId = row?.puesto_asignado_activo_id ?? null;
    const onCurrentPlano =
      assignedId != null &&
      plano?.secciones.some((seccion) =>
        seccion.puestos.some((celda) => celda.activo_id === assignedId)
      );
    setSelectedActivoId(onCurrentPlano ? assignedId : null);
  }, [empleadoId, colaboradores, plano]);

  useEffect(() => {
    userPickedSeatRef.current = false;
  }, [sede, piso]);

  const selectedPuestoSerial = useMemo(() => {
    if (!selectedActivoId || !plano) return null;
    for (const seccion of plano.secciones) {
      for (const celda of seccion.puestos) {
        if (celda.activo_id === selectedActivoId) return celda.serial;
      }
    }
    return null;
  }, [plano, selectedActivoId]);

  async function handleSave() {
    if (!authHeader || !canAssign) return;
    if (!empleadoSeleccionado) {
      setError("Selecciona un colaborador.");
      return;
    }
    if (!selectedActivoId) {
      setError("Selecciona un puesto disponible en el plano.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await feedback.withLoading(
        {
          title: "Guardando asignación",
          description: "Actualizando el plano y la disponibilidad de puestos..."
        },
        async () => {
          const assigned = await assignPuestoFisico(authHeader, {
            empleado_id: empleadoSeleccionado.empleado_id,
            activo_id: selectedActivoId
          });
          const [planoData, colaboradoresData] = await Promise.all([
            fetchPlanoPiso(authHeader, sede, piso),
            listColaboradoresPuesto(authHeader)
          ]);
          setPlano(planoData);
          setColaboradores(colaboradoresData);
          return assigned;
        }
      );
      setNotice(`Puesto ${result.serial} asignado a ${empleadoSeleccionado.empleado_nombre}.`);
      userPickedSeatRef.current = false;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar la asignación");
    } finally {
      setSaving(false);
    }
  }

  if (!canRead) {
    return (
      <Panel title="Acceso restringido">
        <p className="text-sm text-brand-gray">
          Tu usuario no tiene permiso para consultar el plano de puestos físicos.
        </p>
      </Panel>
    );
  }

  return (
    <section className="grid gap-6">
      <section className="surface-card rounded-3xl border border-brand-primary/15 p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
          {moduleLabel}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm text-brand-gray">
          Cada puesto es independiente (por ejemplo, SED1-P1-S1-E01 es solo ese espacio).
          Solo RRHH puede asignar desde aquí; el resto permanece disponible hasta entonces.
        </p>
        {plano ? (
          <p className="mt-2 text-xs font-medium text-brand-primary/80">
            {plano.sede_label} · {plano.label}
            {plano.area_nombre ? ` · ${plano.area_nombre}` : ""}
          </p>
        ) : null}
      </section>

      <Panel title="Colaborador en onboarding">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-ink">
              Seleccionar colaborador
              {colaboradores.length > 0 ? (
                <span className="ml-2 text-xs font-normal text-brand-gray">
                  ({colaboradores.length} en onboarding activo)
                </span>
              ) : null}
            </span>
            <select
              value={empleadoId}
              onChange={(event) => {
                userPickedSeatRef.current = false;
                setEmpleadoId(event.target.value);
                setError(null);
              }}
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none focus:border-brand-primary"
            >
              <option value="">— Elija un colaborador —</option>
              {colaboradores.map((row) => (
                <option key={row.empleado_id} value={String(row.empleado_id)}>
                  {row.empleado_nombre}
                  {row.proceso_codigo ? ` · ${row.proceso_codigo}` : ""}
                  {row.puesto_asignado_serial
                    ? ` · ${row.puesto_asignado_serial}`
                    : " · Sin puesto"}
                </option>
              ))}
            </select>
          </label>
          {canAssign ? (
            <button
              type="button"
              disabled={!empleadoSeleccionado || !selectedActivoId || saving}
              onClick={() => void handleSave()}
              className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_-24px_rgba(20,68,108,0.95)] transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar asignación"}
            </button>
          ) : null}
        </div>
        {notice ? <p className="mt-3 text-sm text-brand-accent">{notice}</p> : null}
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
        {empleadoSeleccionado && selectedActivoId ? (
          <p className="mt-3 text-sm text-brand-primary">
            Asignar a <strong>{empleadoSeleccionado.empleado_nombre}</strong>
            {selectedPuestoSerial ? (
              <>
                {" "}
                el puesto <strong>{selectedPuestoSerial}</strong>
              </>
            ) : (
              <> un puesto del plano actual</>
            )}
            . Pulsa Guardar asignación.
          </p>
        ) : empleadoSeleccionado ? (
          <p className="mt-3 text-sm text-brand-gray">
            Selecciona un puesto disponible en el plano (verde) para{" "}
            {empleadoSeleccionado.empleado_nombre}.
          </p>
        ) : null}
        {!loading && colaboradores.length === 0 ? (
          <p className="mt-3 text-sm text-brand-gray">
            No hay colaboradores con proceso de onboarding activo. Crea un proceso de ingreso
            desde RRHH → Procesos de ingreso.
          </p>
        ) : null}
      </Panel>

      <Panel title="Plano por sede y piso">
        <div className="mb-4 flex flex-wrap gap-2">
          {SEDES.map((sedeNum) => (
            <button
              key={sedeNum}
              type="button"
              disabled={loading || saving}
              onClick={() => {
                if (sedeNum === sede) return;
                setSede(sedeNum);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                sede === sedeNum
                  ? "bg-brand-sky text-white shadow-sm"
                  : "border border-brand-sky/40 text-brand-primary hover:bg-brand-sky/15"
              }`}
            >
              Sede {sedeNum}
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {PISOS.map((pisoNum) => (
            <button
              key={pisoNum}
              type="button"
              disabled={loading || saving}
              onClick={() => {
                if (pisoNum === piso) return;
                setPiso(pisoNum);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                piso === pisoNum
                  ? "bg-brand-primary text-white"
                  : "border border-brand-primary/25 text-brand-primary hover:bg-brand-primary/10"
              }`}
            >
              Piso {pisoNum}
            </button>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded border border-brand-accent/50 bg-brand-accent/20" />
            Disponible
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded border border-brand-gray/35 bg-brand-gray/15" />
            Ocupado
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded border-2 border-brand-primary bg-brand-primary/15" />
            Seleccionado
          </span>
        </div>

        {loading ? (
          <p className="mb-4 text-sm text-brand-gray">Actualizando disposición del plano...</p>
        ) : null}

        {plano ? (
          <div
            className={`grid gap-6 lg:grid-cols-2 transition-opacity ${
              loading || saving ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {plano.secciones.map((seccion) => (
              <div
                key={seccion.seccion}
                className="rounded-2xl border border-brand-primary/15 bg-white/60 p-4"
              >
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand-primary">
                  {seccion.label}
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {seccion.puestos.map((celda) => (
                    <button
                      key={celda.activo_id}
                      type="button"
                      disabled={
                        !canAssign ||
                        (!celda.disponible &&
                          celda.ocupante_empleado_id !== empleadoSeleccionado?.empleado_id)
                      }
                      onClick={() => {
                        if (!canAssign) return;
                        if (!empleadoId) {
                          setError("Primero selecciona un colaborador.");
                          return;
                        }
                        userPickedSeatRef.current = true;
                        setSelectedActivoId(celda.activo_id);
                        setError(null);
                      }}
                      className={`rounded-2xl border p-3 text-left transition ${puestoButtonClass(
                        celda,
                        selectedActivoId
                      )}`}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
                        {celda.serial}
                      </p>
                      <p className="mt-1 text-sm font-medium text-ink">Puesto {celda.numero}</p>
                      <p className="mt-1 text-xs text-brand-gray">
                        {celda.disponible
                          ? "Disponible"
                          : celda.ocupante_nombre
                            ? `Ocupado · ${celda.ocupante_nombre}`
                            : "Ocupado"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </Panel>
    </section>
  );
}
