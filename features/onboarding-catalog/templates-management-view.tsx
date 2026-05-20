"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { Switch } from "@/components/ui/switch";
import { useFeedback } from "@/providers/feedback-provider";
import * as catalogService from "@/lib/services/onboarding-catalog";
import type { Cargo } from "@/lib/types/cargo";
import {
  itemTypeNeedsSpecs,
  labelItemType,
  type OnboardingItem,
  type OnboardingTemplate,
  type OnboardingTemplatePayload,
  type PlantillaItemPayload
} from "@/lib/types/onboarding-catalog";

type TemplateDraftItem = PlantillaItemPayload & {
  localId: string;
};

type TemplateFormState = {
  cargo_id: number;
  version: number;
  vigente_desde: string;
  vigente_hasta: string;
  activa: boolean;
  items: TemplateDraftItem[];
};

type TemplatesManagementViewProps = {
  authHeader: string | null;
  cargos: Cargo[];
  forcedAreaId?: number | null;
  forcedAreaIds?: number[];
  title?: string;
};

function getTemplateCatalogErrorMessage(err: unknown) {
  const message = err instanceof Error ? err.message : "";
  if (message.includes("403") || message.toLowerCase().includes("role")) {
    return "El backend esta rechazando plantillas para el rol actual. Para JEFE_INMEDIATO, /api/plantillas-onboarding debe permitir gestionar plantillas de su area.";
  }
  return message || "No se pudo cargar el catalogo de plantillas";
}

const today = new Date().toISOString().slice(0, 10);

function emptyForm(cargoId = 0): TemplateFormState {
  return {
    cargo_id: cargoId,
    version: 1,
    vigente_desde: today,
    vigente_hasta: "",
    activa: true,
    items: []
  };
}

function getItemSpecLabels(items: OnboardingItem[]) {
  const specs = items.reduce(
    (acc, item) => {
      const needs = itemTypeNeedsSpecs(item.tipo_item);
      return {
        computer: acc.computer || needs.computer,
        software: acc.software || needs.software,
        sizes: acc.sizes || needs.sizes
      };
    },
    { computer: false, software: false, sizes: false }
  );

  return [
    specs.computer ? "tipo de computador" : null,
    specs.software ? "licencias / accesos" : null,
    specs.sizes ? "tallas / dotacion" : null
  ].filter(Boolean);
}

export function TemplatesManagementView({
  authHeader,
  cargos,
  forcedAreaId = null,
  forcedAreaIds,
  title = "Plantillas de onboarding"
}: TemplatesManagementViewProps) {
  const feedback = useFeedback();
  const [templates, setTemplates] = useState<OnboardingTemplate[]>([]);
  const [items, setItems] = useState<OnboardingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedCargoId, setSelectedCargoId] = useState<number>(0);
  const [editingTemplate, setEditingTemplate] =
    useState<OnboardingTemplate | null>(null);
  const [form, setForm] = useState<TemplateFormState>(emptyForm());
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allowedAreaIds = useMemo(
    () =>
      new Set(
        (forcedAreaIds ?? (forcedAreaId ? [forcedAreaId] : []))
          .filter((areaId): areaId is number => Number.isFinite(areaId))
          .map(Number)
      ),
    [forcedAreaId, forcedAreaIds]
  );

  const availableCargos = useMemo(
    () =>
      cargos
        .filter((cargo) => cargo.state)
        .filter(
          (cargo) => !allowedAreaIds.size || allowedAreaIds.has(Number(cargo.area.id))
        )
        .slice()
        .sort((left, right) => left.name.localeCompare(right.name)),
    [allowedAreaIds, cargos]
  );

  const cargoById = useMemo(
    () => new Map(cargos.map((cargo) => [cargo.id, cargo])),
    [cargos]
  );

  const availableItems = useMemo(
    () =>
      items
        .filter((item) => item.activo)
        .filter(
          (item) => !allowedAreaIds.size || allowedAreaIds.has(Number(item.area_id))
        )
        .slice()
        .sort((left, right) => left.nombre.localeCompare(right.nombre)),
    [allowedAreaIds, items]
  );

  const loadCatalog = useCallback(async () => {
    if (!authHeader) return;
    setLoading(true);
    try {
      const [templatesResponse, itemsResponse] = await Promise.all([
        catalogService.listTemplates(authHeader),
        catalogService.listItems(authHeader)
      ]);
      setTemplates(templatesResponse.items);
      setItems(itemsResponse.items);
      setError(null);
    } catch (err) {
      setError(getTemplateCatalogErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [authHeader]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (!selectedCargoId && availableCargos[0]) {
      setSelectedCargoId(availableCargos[0].id);
      return;
    }

    if (
      selectedCargoId &&
      availableCargos.length &&
      !availableCargos.some((cargo) => cargo.id === selectedCargoId)
    ) {
      setSelectedCargoId(availableCargos[0].id);
    }
  }, [availableCargos, selectedCargoId]);

  const templatesByCargo = useMemo(
    () =>
      templates
        .filter((template) => {
          if (!allowedAreaIds.size) return true;
          const areaId =
            template.cargo?.area.id ?? cargoById.get(template.cargo_id)?.area.id;
          return allowedAreaIds.has(Number(areaId));
        })
        .filter((template) => !selectedCargoId || template.cargo_id === selectedCargoId)
        .slice()
        .sort((left, right) => right.version - left.version),
    [allowedAreaIds, cargoById, selectedCargoId, templates]
  );

  function getTemplateItems(template: OnboardingTemplate) {
    const itemById = new Map(items.map((item) => [item.id, item]));
    return (template.items ?? [])
      .map((templateItem) => templateItem.item ?? itemById.get(templateItem.item_id))
      .filter(Boolean) as OnboardingItem[];
  }

  function openCreateForm() {
    const nextCargoId = selectedCargoId || availableCargos[0]?.id || 0;
    setEditingTemplate(null);
    setForm(emptyForm(nextCargoId));
    setShowForm(true);
  }

  function openEditForm(template: OnboardingTemplate) {
    setEditingTemplate(template);
    setForm({
      cargo_id: template.cargo_id,
      version: template.version,
      vigente_desde: template.vigente_desde.slice(0, 10),
      vigente_hasta: template.vigente_hasta?.slice(0, 10) ?? "",
      activa: template.activa,
      items: (template.items ?? []).map((item) => ({
        localId: String(item.id),
        item_id: item.item_id,
        sla_dias: item.sla_dias,
        requiere_validacion_jefe: item.requiere_validacion_jefe
      }))
    });
    setShowForm(true);
  }

  function addDraftItem() {
    const firstAvailable = availableItems.find(
      (item) => !form.items.some((draftItem) => draftItem.item_id === item.id)
    );
    if (!firstAvailable) return;
    setForm((previous) => ({
      ...previous,
      items: [
        ...previous.items,
        {
          localId: crypto.randomUUID(),
          item_id: firstAvailable.id,
          sla_dias: 3,
          requiere_validacion_jefe: false
        }
      ]
    }));
  }

  function updateDraftItem(
    localId: string,
    payload: Partial<Omit<TemplateDraftItem, "localId">>
  ) {
    setForm((previous) => ({
      ...previous,
      items: previous.items.map((item) =>
        item.localId === localId ? { ...item, ...payload } : item
      )
    }));
  }

  function removeDraftItem(localId: string) {
    setForm((previous) => ({
      ...previous,
      items: previous.items.filter((item) => item.localId !== localId)
    }));
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authHeader) return;
    const payload: OnboardingTemplatePayload = {
      cargo_id: form.cargo_id,
      version: form.version,
      vigente_desde: form.vigente_desde,
      vigente_hasta: form.vigente_hasta || null,
      activa: form.activa,
      items: form.items.map(({ item_id, sla_dias, requiere_validacion_jefe }) => ({
        item_id,
        sla_dias,
        requiere_validacion_jefe
      }))
    };

    setSaving(true);
    try {
      await feedback.withLoading(
        {
          title: editingTemplate ? "Actualizando plantilla" : "Creando plantilla",
          description: "Estamos guardando la configuracion de items por cargo."
        },
        () =>
          editingTemplate
            ? catalogService.updateTemplate(authHeader, editingTemplate.id, payload)
            : catalogService.createTemplate(authHeader, payload)
      );
      setShowForm(false);
      setEditingTemplate(null);
      setSelectedCargoId(form.cargo_id);
      await loadCatalog();
    } catch (err) {
      feedback.showAlert({
        variant: "error",
        title: "No se pudo guardar la plantilla",
        description: getTemplateCatalogErrorMessage(err)
      });
    } finally {
      setSaving(false);
    }
  }

  async function toggleTemplate(template: OnboardingTemplate) {
    if (!authHeader) return;
    const confirmed = await feedback.confirm({
      title: template.activa ? "Desactivar plantilla" : "Activar plantilla",
      description: `Vas a cambiar la disponibilidad de la plantilla v${template.version}.`,
      confirmLabel: template.activa ? "Desactivar" : "Activar"
    });
    if (!confirmed) return;

    await feedback.withLoading(
      {
        title: "Actualizando plantilla",
        description: "Estamos sincronizando su estado."
      },
      () =>
        catalogService.updateTemplate(authHeader, template.id, {
          cargo_id: template.cargo_id,
          version: template.version,
          vigente_desde: template.vigente_desde,
          vigente_hasta: template.vigente_hasta,
          activa: !template.activa,
          items: (template.items ?? []).map((item) => ({
            item_id: item.item_id,
            sla_dias: item.sla_dias,
            requiere_validacion_jefe: item.requiere_validacion_jefe
          }))
        })
    );
    await loadCatalog();
  }

  return (
    <Panel
      title={title}
      right={<PillBadge label={`${templatesByCargo.length} versiones`} />}
    >
      <div className="grid gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <label className="grid gap-1.5 text-sm md:min-w-[320px]">
            <span className="font-medium text-black/70">Cargo</span>
            <select
              value={selectedCargoId}
              onChange={(event) => setSelectedCargoId(Number(event.target.value))}
              className="surface-input h-11 rounded-xl border px-3 outline-none focus:border-brand-primary"
            >
              {availableCargos.map((cargo) => (
                <option key={cargo.id} value={cargo.id}>
                  {cargo.name} · {cargo.area.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={openCreateForm}
            disabled={!availableCargos.length}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand-primary px-4 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <span className="material-symbols-rounded text-[20px]">add</span>
            Crear plantilla
          </button>
        </div>

        {error ? (
          <p className="rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="grid gap-3">
          {loading ? (
            <p className="text-sm text-brand-gray">Cargando plantillas...</p>
          ) : templatesByCargo.length ? (
            templatesByCargo.map((template) => {
              const templateItems = getTemplateItems(template);
              const specLabels = getItemSpecLabels(templateItems);
              return (
                <article
                  key={template.id}
                  className="surface-soft rounded-2xl border p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-ink">
                          {template.cargo?.name ??
                            cargoById.get(template.cargo_id)?.name ??
                            "Cargo"} · version {template.version}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            template.activa
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-danger/5 text-danger"
                          }`}
                        >
                          {template.activa ? "Activa" : "Inactiva"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-brand-gray">
                        Vigencia desde {template.vigente_desde.slice(0, 10)}
                        {template.vigente_hasta
                          ? ` hasta ${template.vigente_hasta.slice(0, 10)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(template)}
                        className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleTemplate(template)}
                        className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5"
                      >
                        {template.activa ? "Desactivar" : "Activar"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {templateItems.length ? (
                      templateItems.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-full border border-black/10 px-3 py-1 text-xs text-ink"
                        >
                          {item.nombre} · {labelItemType(item.tipo_item)}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-brand-gray">Sin items asociados.</span>
                    )}
                  </div>

                  {specLabels.length ? (
                    <p className="mt-3 text-xs text-brand-gray">
                      Esta seleccion habilita formularios de {specLabels.join(", ")}.
                    </p>
                  ) : null}
                </article>
              );
            })
          ) : (
            <p className="rounded-2xl border border-black/10 px-4 py-6 text-sm text-brand-gray">
              No hay plantillas para este cargo. Crea una seleccion base para que
              proximos procesos de onboarding puedan generar solicitudes automaticas.
            </p>
          )}
        </div>
      </div>

      {showForm ? (
        <ModalSurface className="max-w-4xl" onBackdropClick={() => setShowForm(false)}>
          <form className="grid gap-5" onSubmit={submitForm}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gray">
                Plantilla por cargo
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-ink">
                {editingTemplate ? "Editar plantilla" : "Crear plantilla"}
              </h2>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-black/70">Cargo</span>
                <select
                  value={form.cargo_id}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      cargo_id: Number(event.target.value)
                    }))
                  }
                  className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
                >
                  {availableCargos.map((cargo) => (
                    <option key={cargo.id} value={cargo.id}>
                      {cargo.name} · {cargo.area.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-black/70">Version</span>
                <input
                  type="number"
                  min={1}
                  value={form.version}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      version: Number(event.target.value)
                    }))
                  }
                  className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
                />
              </label>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-black/70">Vigente desde</span>
                <input
                  type="date"
                  value={form.vigente_desde}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      vigente_desde: event.target.value
                    }))
                  }
                  required
                  className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
                />
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-black/70">Vigente hasta</span>
                <input
                  type="date"
                  value={form.vigente_hasta}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      vigente_hasta: event.target.value
                    }))
                  }
                  className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
                />
              </label>

              <Switch
                checked={form.activa}
                onCheckedChange={(checked) =>
                  setForm((previous) => ({ ...previous, activa: checked }))
                }
                label="Activa"
                className="self-end"
              />
            </div>

            <div className="grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-ink">Items requeridos</h3>
                <button
                  type="button"
                  onClick={addDraftItem}
                  disabled={!availableItems.length}
                  className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5 disabled:opacity-60"
                >
                  Agregar item
                </button>
              </div>

              {form.items.length ? (
                <div className="grid gap-3">
                  {form.items.map((draftItem) => (
                    <div
                      key={draftItem.localId}
                      className="grid gap-3 rounded-2xl border border-black/10 p-3 md:grid-cols-[1fr_120px_160px_auto]"
                    >
                      <select
                        value={draftItem.item_id}
                        onChange={(event) =>
                          updateDraftItem(draftItem.localId, {
                            item_id: Number(event.target.value)
                          })
                        }
                        className="surface-input h-11 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
                      >
                        {availableItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.nombre} · {labelItemType(item.tipo_item)}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        value={draftItem.sla_dias}
                        onChange={(event) =>
                          updateDraftItem(draftItem.localId, {
                            sla_dias: Number(event.target.value)
                          })
                        }
                        aria-label="SLA en dias"
                        className="surface-input h-11 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
                      />
                      <label className="flex items-center gap-2 text-sm text-ink">
                        <input
                          type="checkbox"
                          checked={draftItem.requiere_validacion_jefe}
                          onChange={(event) =>
                            updateDraftItem(draftItem.localId, {
                              requiere_validacion_jefe: event.target.checked
                            })
                          }
                        />
                        Valida jefe
                      </label>
                      <button
                        type="button"
                        onClick={() => removeDraftItem(draftItem.localId)}
                        className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-black/10 px-4 py-5 text-sm text-brand-gray">
                  Agrega al menos un item estructurado del catalogo. Si falta uno,
                  crealo primero en la vista de items.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-2xl border border-black/10 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-black/5"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || !form.cargo_id || !form.items.length}
                className="rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
              >
                {saving ? "Guardando..." : "Guardar plantilla"}
              </button>
            </div>
          </form>
        </ModalSurface>
      ) : null}
    </Panel>
  );
}
