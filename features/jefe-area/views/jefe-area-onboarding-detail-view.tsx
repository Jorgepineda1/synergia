"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Panel } from "@/components/ui/panel";
import { StatusRow } from "@/components/ui/status-row";
import { ItemFormModal } from "@/features/onboarding-catalog/item-form-modal";
import { OnboardingStepsTimeline } from "@/features/jefe-area/components/onboarding-steps-timeline";
import { useJefeAreaModuleContext } from "@/features/jefe-area/jefe-area-module-provider";
import * as catalogService from "@/lib/services/onboarding-catalog";
import * as areaOperatorService from "@/lib/services/area-operator";
import {
  allowedJefeOnboardingTransitions,
  labelProcesoOnboardingEstado,
  type JefeOnboardingEstado,
  type JefeOnboardingProcess,
  type PasoSeguimientoOnboarding,
  type TipoComputador
} from "@/lib/types/jefe-area";
import {
  itemTypeNeedsSpecs,
  labelItemType,
  type OnboardingItemPayload,
  type OnboardingTemplate,
  type OnboardingItem
} from "@/lib/types/onboarding-catalog";
import { useFeedback } from "@/providers/feedback-provider";

const tipoOptions: { value: TipoComputador; label: string }[] = [
  { value: "Laptop", label: "Laptop" },
  { value: "Desktop", label: "Desktop" },
  { value: "No aplica", label: "No aplica" }
];

function jsonObjectToText(value: Record<string, unknown> | null | undefined) {
  if (!value || Object.keys(value).length === 0) return "";
  const detail = value.detalle;
  return typeof detail === "string" ? detail : JSON.stringify(value, null, 2);
}

function textToJsonObject(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return {};

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : { detalle: trimmed };
  } catch {
    return { detalle: trimmed };
  }
}

function normalizeSpecKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function getSoftwareDetailValue(
  value: Record<string, unknown> | null | undefined,
  item: OnboardingItem
) {
  if (!value) return "";
  const entry = value[normalizeSpecKey(item.nombre)] ?? value[String(item.id)];
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  if (entry && typeof entry === "object" && !Array.isArray(entry)) {
    const detail = (entry as Record<string, unknown>).detalle;
    return typeof detail === "string" ? detail : JSON.stringify(entry, null, 2);
  }
  return "";
}

function buildSoftwareDetailsPayload(
  items: OnboardingItem[],
  details: Record<number, string>
) {
  return items.reduce<Record<string, { item_id: number; detalle: string }>>(
    (acc, item) => {
      const detail = details[item.id]?.trim();
      if (!detail) return acc;
      acc[normalizeSpecKey(item.nombre)] = {
        item_id: item.id,
        detalle: detail
      };
      return acc;
    },
    {}
  );
}

export function JefeAreaOnboardingDetailView({ procesoId }: { procesoId: number }) {
  const feedback = useFeedback();
  const {
    session,
    fetchProceso,
    saveEspecificaciones,
    fetchOnboarding,
    updateOnboardingEstado
  , areas
  } = useJefeAreaModuleContext();
  const [proceso, setProceso] = useState<JefeOnboardingProcess | null>(null);
  const [catalogItems, setCatalogItems] = useState<OnboardingItem[]>([]);
  const [templates, setTemplates] = useState<OnboardingTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [estadoUpdating, setEstadoUpdating] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [itemSaving, setItemSaving] = useState(false);
  const [templateSaving, setTemplateSaving] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [templateItems, setTemplateItems] = useState<OnboardingItem[]>([]);

  const [tipoComputador, setTipoComputador] =
    useState<TipoComputador>("No aplica");
  const [softwareDetails, setSoftwareDetails] = useState<Record<number, string>>({});
  const [tallas, setTallas] = useState("");
  const [observaciones, setObservaciones] = useState("");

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
          setTallas(jsonObjectToText(esp.tallas_uniforme));
          setObservaciones(esp.observaciones ?? "");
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

  useEffect(() => {
    let cancelled = false;
    if (!session.authHeader || !proceso) return;

    const directItems =
      proceso.plantilla?.items
        ?.map((templateItem) => templateItem.item)
        .filter(Boolean) ?? [];
    if (directItems.length) {
      setTemplateItems(directItems as OnboardingItem[]);
    }

    setCatalogLoading(true);
    void Promise.all([
      catalogService.listTemplates(session.authHeader),
      catalogService.listItems(session.authHeader)
    ])
      .then(([templatesResponse, itemsResponse]) => {
        if (cancelled) return;
        setCatalogItems(itemsResponse.items);
        setTemplates(templatesResponse.items);
        const cargoId = proceso.empleado.cargo.id;
        const activeTemplate = templatesResponse.items
          .filter((template) => template.cargo_id === cargoId && template.activa)
          .sort((left, right) => right.version - left.version)[0];

        const byId = new Map(itemsResponse.items.map((item) => [item.id, item]));
        setTemplateItems(
          (activeTemplate?.items ?? [])
            .map((templateItem) => templateItem.item ?? byId.get(templateItem.item_id))
            .filter(Boolean) as OnboardingItem[]
        );
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setTemplateItems([]);
          const message = err instanceof Error ? err.message : "";
          if (message.includes("403") || message.toLowerCase().includes("role")) {
            setLocalError(
              "El frontend ya permite esta gestion al jefe de area, pero el backend esta rechazando /api/items o /api/plantillas-onboarding para JEFE_INMEDIATO."
            );
          }
        }
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [proceso, session.authHeader]);

  const requiredSpecs = useMemo(
    () =>
      templateItems.reduce(
        (acc, item) => {
          const needs = itemTypeNeedsSpecs(item.tipo_item);
          return {
            computer: acc.computer || needs.computer,
            software: acc.software || needs.software,
            sizes: acc.sizes || needs.sizes
          };
        },
        { computer: false, software: false, sizes: false }
      ),
    [templateItems]
  );
  const softwareSpecItems = useMemo(
    () =>
      templateItems.filter((item) => {
        const needs = itemTypeNeedsSpecs(item.tipo_item);
        return needs.software;
      }),
    [templateItems]
  );

  const procesoAreaId = proceso?.empleado.cargo.area.id ?? null;
  const procesoArea = proceso?.empleado.cargo.area ?? null;
  const activeTemplate = useMemo(
    () =>
      proceso
        ? templates
            .filter(
              (template) =>
                template.cargo_id === proceso.empleado.cargo.id && template.activa
            )
            .sort((left, right) => right.version - left.version)[0] ?? null
        : null,
    [proceso, templates]
  );
  const availableCatalogItems = useMemo(
    () =>
      catalogItems
        .filter((item) => item.activo)
        .filter((item) => !procesoAreaId || item.area_id === procesoAreaId)
        .filter((item) => !templateItems.some((selected) => selected.id === item.id))
        .sort((left, right) => left.nombre.localeCompare(right.nombre)),
    [catalogItems, procesoAreaId, templateItems]
  );

  useEffect(() => {
    const specs = proceso?.especificacion_tecnica?.licencias_software;
    setSoftwareDetails((previous) => {
      const next: Record<number, string> = {};
      for (const item of softwareSpecItems) {
        next[item.id] = previous[item.id] ?? getSoftwareDetailValue(specs, item);
      }
      return next;
    });
  }, [proceso?.especificacion_tecnica?.licencias_software, softwareSpecItems]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!session.canEditEspecificacionesOnboarding) return;
    setSaving(true);
    setLocalError(null);
    setNotice(null);
    try {
      await feedback.withLoading(
        {
          title: "Guardando especificaciones",
          description: "Estamos registrando los requerimientos tecnicos del proceso."
        },
        () =>
          saveEspecificaciones(procesoId, {
            tipo_computador: requiredSpecs.computer ? tipoComputador : "No aplica",
            licencias_software: requiredSpecs.software
              ? buildSoftwareDetailsPayload(softwareSpecItems, softwareDetails)
              : {},
            tallas_uniforme: requiredSpecs.sizes ? textToJsonObject(tallas) : {},
            observaciones: observaciones.trim() || null
          })
      );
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
    const ok = await feedback.confirm({
      variant: nuevo === "cerrado" ? "danger" : "primary",
      title:
        nuevo === "cerrado"
          ? "Culminar proceso de onboarding"
          : "Actualizar etapa del proceso",
      description:
        nuevo === "cerrado"
          ? "El proceso quedara cerrado. Confirma solo si el colaborador culmino el onboarding y las solicitudes operativas ya estan resueltas."
          : `El proceso pasara a ${labelProcesoOnboardingEstado(nuevo)}.`,
      confirmLabel: nuevo === "cerrado" ? "Culminar proceso" : "Actualizar etapa"
    });
    if (!ok) return;

    setEstadoUpdating(true);
    setLocalError(null);
    setNotice(null);
    try {
      const next = await feedback.withLoading(
        {
          title: "Actualizando onboarding",
          description: "Estamos sincronizando la etapa del proceso."
        },
        () => updateOnboardingEstado(procesoId, { estado: nuevo })
      );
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

  function getTimelineActionLabel(paso: PasoSeguimientoOnboarding) {
    if (!session.canEditEspecificacionesOnboarding || estadoUpdating) return null;
    if (proceso?.estado === "cerrado") return null;
    const kind = getStepKind(paso);
    if (kind === "gestion" && proceso?.estado === "registrado") {
      return "Realizar solicitud";
    }
    if (kind === "gestion" && proceso?.estado === "en_proceso") {
      return "Gestionar items y especificaciones";
    }
    if (kind === "cierre" && proceso?.estado === "en_proceso") {
      return "Culminar proceso";
    }
    return null;
  }

  function handleTimelineAction(paso: PasoSeguimientoOnboarding) {
    const kind = getStepKind(paso);
    if (kind === "gestion" && proceso?.estado === "registrado") {
      void aplicarTransicion("en_proceso");
    }
    if (kind === "gestion" && proceso?.estado === "en_proceso") {
      document
        .getElementById("jefe-area-especificaciones")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (kind === "cierre" && proceso?.estado === "en_proceso") {
      void aplicarTransicion("cerrado");
    }
  }

  function getStepKind(paso: PasoSeguimientoOnboarding) {
    const value = `${paso.clave} ${paso.titulo}`.toLowerCase();
    if (value.includes("cierre") || value.includes("cerr")) return "cierre";
    if (value.includes("gestion") || value.includes("gestión")) return "gestion";
    return "registro";
  }

  function addExistingItem(itemId: number) {
    const item = catalogItems.find((candidate) => candidate.id === itemId);
    if (!item) return;
    setTemplateItems((previous) =>
      previous.some((selected) => selected.id === item.id)
        ? previous
        : [...previous, item]
    );
  }

  function removeSelectedItem(itemId: number) {
    setTemplateItems((previous) => previous.filter((item) => item.id !== itemId));
  }

  async function createProcessItem(payload: OnboardingItemPayload) {
    if (!session.authHeader) return;
    setItemSaving(true);
    try {
      const created = await feedback.withLoading(
        {
          title: "Creando item",
          description: "Estamos guardando el item en el catalogo."
        },
        () => catalogService.createItem(session.authHeader!, payload)
      );
      setCatalogItems((previous) => [...previous, created]);
      setTemplateItems((previous) => [...previous, created]);
      // Enviar solicitud al operador de area correspondiente y agregar el item a la solicitud
      try {
        if (proceso && (created.area_id || payload.area_id)) {
          const areaId = created.area_id ?? payload.area_id;
          const solicitud = await areaOperatorService.createAreaRequest(
            session.authHeader!,
            {
              area_id: Number(areaId),
              descripcion: `Solicitud de item ${created.nombre} para proceso ${proceso.codigo_proceso}`
            }
          );

          await areaOperatorService.addAreaRequestItem(
            session.authHeader!,
            solicitud.id,
            {
              item_id: created.id,
              cantidad_solicitada: 1,
              requiere_validacion_jefe: false,
              observaciones: `Item creado para solicitud de área ${solicitud.codigo}`
            }
          );

          setNotice(
            "Solicitud enviada al operador de área correspondiente y item agregado a la solicitud."
          );
        }
      } catch (err) {
        feedback.showAlert({
          variant: "warning",
          title: "Item creado, pero no se pudo completar la solicitud de área",
          description: err instanceof Error ? err.message : String(err)
        });
      }
      setShowItemForm(false);
    } catch (err) {
      feedback.showAlert({
        variant: "error",
        title: "No se pudo crear el item",
        description:
          err instanceof Error
            ? err.message
            : "El backend rechazo la creacion del item."
      });
    } finally {
      setItemSaving(false);
    }
  }

  async function saveItemsAsTemplate() {
    if (!session.authHeader || !proceso || !templateItems.length) return;
    setTemplateSaving(true);
    try {
      const itemsPayload = templateItems.map((item) => ({
        item_id: item.id,
        sla_dias: 3,
        requiere_validacion_jefe: false
      }));
      const payload = {
        cargo_id: proceso.empleado.cargo.id,
        version: activeTemplate ? activeTemplate.version + 1 : 1,
        vigente_desde: new Date().toISOString().slice(0, 10),
        vigente_hasta: null,
        activa: true,
        items: itemsPayload
      };
      const saved = await feedback.withLoading(
        {
          title: activeTemplate ? "Actualizando plantilla" : "Creando plantilla",
          description: "Estamos guardando la seleccion para futuros ingresos."
        },
        () =>
          activeTemplate
            ? catalogService.updateTemplate(session.authHeader!, activeTemplate.id, payload)
            : catalogService.createTemplate(session.authHeader!, payload)
      );
      setTemplates((previous) => [
        saved,
        ...previous.filter((template) => template.id !== saved.id)
      ]);
      setNotice("Plantilla guardada para este cargo.");
    } catch (err) {
      feedback.showAlert({
        variant: "error",
        title: "No se pudo guardar la plantilla",
        description:
          err instanceof Error
            ? err.message
            : "El backend rechazo la plantilla del cargo."
      });
    } finally {
      setTemplateSaving(false);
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

      <Panel title="Seguimiento y gestion del proceso">
        <p className="mb-4 text-sm text-brand-gray">
          Etapas según el estado del proceso: registro, gestion de onboarding y cierre.
          Las etapas con accion muestran controles al pasar el cursor.
        </p>
        {proceso.pasos_seguimiento?.length ? (
          <OnboardingStepsTimeline
            pasos={proceso.pasos_seguimiento.map((paso) => ({
              ...paso,
              titulo:
                paso.titulo.toLowerCase().includes("gestion operativa")
                  ? "Gestion de onboarding"
                  : paso.titulo
            }))}
            variant="full"
            getActionLabel={getTimelineActionLabel}
            onStepAction={handleTimelineAction}
          />
        ) : (
          <p className="text-sm text-brand-gray">
            No se recibió el detalle de etapas. Asegúrate de usar la versión actual del
            API de jefe de área.
          </p>
        )}
      </Panel>

      <Panel title="Especificaciones tecnicas" id="jefe-area-especificaciones">
        {!session.canEditEspecificacionesOnboarding ? (
          <p className="text-sm text-brand-gray">
            No tienes permiso para editar especificaciones. Si necesitas hacerlo,
            contacta a administración para revisar tu rol.
          </p>
        ) : (
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 rounded-2xl border border-black/10 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Items requeridos para este ingreso
                  </p>
                  {procesoArea ? (
                    <p className="mt-1 text-xs text-brand-gray">
                      Area responsable: {procesoArea.name}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowItemForm(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-brand-primary/20 px-3 py-2 text-xs font-semibold text-brand-primary transition hover:bg-brand-primary/10"
                  >
                    <span className="material-symbols-rounded text-[18px]">add</span>
                    Crear item
                  </button>
                  <button
                    type="button"
                    disabled={!templateItems.length || templateSaving}
                    onClick={() => void saveItemsAsTemplate()}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-3 py-2 text-xs font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
                  >
                    <span className="material-symbols-rounded text-[18px]">save</span>
                    Guardar plantilla
                  </button>
                </div>
              </div>
              {catalogLoading ? (
                <p className="mt-2 text-sm text-brand-gray">Cargando items...</p>
              ) : templateItems.length ? (
                <div className="flex flex-wrap gap-2">
                  {templateItems.map((item) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-1 text-xs text-ink"
                    >
                      {item.nombre} · {labelItemType(item.tipo_item)}
                      <button
                        type="button"
                        onClick={() => removeSelectedItem(item.id)}
                        className="text-brand-gray transition hover:text-danger"
                        aria-label={`Quitar ${item.nombre}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-brand-gray">
                  No hay plantilla activa asociada al cargo. Agrega items o crea uno
                  nuevo para preparar este ingreso.
                </p>
              )}
              {availableCatalogItems.length ? (
                <label className="grid gap-1.5 text-sm md:max-w-xl">
                  <span className="font-medium text-black/70">
                    Agregar item existente
                  </span>
                  <select
                    value=""
                    onChange={(event) => {
                      const itemId = Number(event.target.value);
                      if (itemId) addExistingItem(itemId);
                    }}
                    className="surface-input h-11 rounded-xl border px-3 outline-none focus:border-brand-primary"
                  >
                    <option value="">Selecciona un item del catalogo</option>
                    {availableCatalogItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nombre} · {labelItemType(item.tipo_item)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </div>

            {requiredSpecs.computer ? (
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
            ) : null}

            {requiredSpecs.software ? (
              <div className="grid gap-3 rounded-2xl border border-black/10 p-4">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Software / accesos requeridos
                  </p>
                  <p className="mt-1 text-xs text-brand-gray">
                    Los items definen que se necesita. Agrega solo detalles
                    adicionales cuando aplique.
                  </p>
                </div>
                <div className="grid gap-3">
                  {softwareSpecItems.map((item) => (
                    <label
                      key={item.id}
                      className="grid gap-2 rounded-2xl border border-black/10 bg-white/60 p-3 text-sm"
                    >
                      <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        <span className="material-symbols-rounded text-[18px] text-brand-primary">
                          check_circle
                        </span>
                        {item.nombre}
                        <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-xs font-medium text-brand-primary">
                          {labelItemType(item.tipo_item)}
                        </span>
                      </span>
                      <input
                        value={softwareDetails[item.id] ?? ""}
                        onChange={(event) =>
                          setSoftwareDetails((previous) => ({
                            ...previous,
                            [item.id]: event.target.value
                          }))
                        }
                        placeholder="Detalle opcional: perfil, licencia, repositorios o alcance"
                        className="surface-input h-11 rounded-xl border px-3 outline-none transition focus:border-brand-primary"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {requiredSpecs.sizes ? (
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">
                Tallas (uniforme / EPP, si aplica)
              </span>
              <textarea
                value={tallas}
                onChange={(e) => setTallas(e.target.value)}
                rows={2}
                placeholder='Ej. Camisa M, pantalón 32 o {"camisa": "M", "zapato": "42"}'
                className="surface-input min-h-[80px] w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-brand-primary"
              />
            </label>
            ) : null}

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Observaciones</span>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={3}
                placeholder="Notas adicionales para la preparación del ingreso"
                className="surface-input min-h-[96px] w-full rounded-2xl border px-4 py-3 outline-none transition focus:border-brand-primary"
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
              {allowedJefeOnboardingTransitions(proceso.estado).includes("en_proceso") ? (
                <button
                  type="button"
                  disabled={saving || estadoUpdating}
                  onClick={() => void aplicarTransicion("en_proceso")}
                  className="ml-3 rounded-2xl border border-brand-primary/20 px-6 py-3 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary/10 disabled:opacity-50"
                >
                  Realizar solicitud
                </button>
              ) : null}
            </div>
          </form>
        )}
      </Panel>

      {showItemForm && (
        <ItemFormModal
          areas={areas}
          /* No forcedAreaId so selector stays enabled for jefe-area */
          saving={itemSaving}
          onCancel={() => setShowItemForm(false)}
          onSubmit={createProcessItem}
        />
      )}
    </section>
  );
}
