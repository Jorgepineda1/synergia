"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import { useFeedback } from "@/providers/feedback-provider";
import { ItemFormModal } from "@/features/onboarding-catalog/item-form-modal";
import * as catalogService from "@/lib/services/onboarding-catalog";
import {
  labelItemType,
  type OnboardingItem,
  type OnboardingItemPayload
} from "@/lib/types/onboarding-catalog";
import type { Area } from "@/lib/types/user";

type ItemsManagementViewProps = {
  authHeader: string | null;
  areas: Area[];
  forcedAreaId?: number | null;
  forcedAreaIds?: number[];
  title?: string;
};

function getCatalogErrorMessage(err: unknown) {
  const message = err instanceof Error ? err.message : "";
  if (message.includes("403") || message.toLowerCase().includes("role")) {
    return "El backend esta rechazando este catalogo para el rol actual. Para JEFE_INMEDIATO, /api/items debe permitir consultar y gestionar items de su area.";
  }
  return message || "No se pudieron cargar los items";
}

export function ItemsManagementView({
  authHeader,
  areas,
  forcedAreaId = null,
  forcedAreaIds,
  title = "Items"
}: ItemsManagementViewProps) {
  const feedback = useFeedback();
  const [items, setItems] = useState<OnboardingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<OnboardingItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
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

  const loadItems = useCallback(async () => {
    if (!authHeader) return;
    setLoading(true);
    try {
      const data = await catalogService.listItems(authHeader);
      setItems(data.items);
      setError(null);
    } catch (err) {
      setError(getCatalogErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [authHeader]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const visibleItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return items.filter((item) => {
      if (allowedAreaIds.size && !allowedAreaIds.has(Number(item.area_id))) {
        return false;
      }
      if (typeFilter && item.tipo_item !== typeFilter) return false;
      if (!normalizedSearch) return true;
      return [item.nombre, item.descripcion, item.area?.name, item.tipo_item]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch));
    });
  }, [allowedAreaIds, items, search, typeFilter]);

  const itemTypes = useMemo(
    () => Array.from(new Set(items.map((item) => item.tipo_item))).sort(),
    [items]
  );

  async function handleSubmit(payload: OnboardingItemPayload) {
    if (!authHeader) return;
    setSaving(true);
    try {
      await feedback.withLoading(
        {
          title: editingItem ? "Actualizando item" : "Creando item",
          description: "Estamos guardando el catalogo de necesidades."
        },
        () =>
          editingItem
            ? catalogService.updateItem(authHeader, editingItem.id, payload)
            : catalogService.createItem(authHeader, payload)
      );
      setShowForm(false);
      setEditingItem(null);
      await loadItems();
    } catch (err) {
      feedback.showAlert({
        variant: "error",
        title: "No se pudo guardar el item",
        description: getCatalogErrorMessage(err)
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(item: OnboardingItem) {
    if (!authHeader) return;
    const confirmed = await feedback.confirm({
      title: item.activo ? "Desactivar item" : "Activar item",
      description: `Vas a cambiar el estado de ${item.nombre}.`,
      confirmLabel: item.activo ? "Desactivar" : "Activar"
    });
    if (!confirmed) return;

    await feedback.withLoading(
      {
        title: "Actualizando item",
        description: "Estamos sincronizando el estado del catalogo."
      },
      () =>
        catalogService.updateItem(authHeader, item.id, {
          nombre: item.nombre,
          descripcion: item.descripcion ?? null,
          tipo_item: item.tipo_item,
          requiere_serial: item.requiere_serial,
          area_id: item.area_id,
          activo: !item.activo
        })
    );
    await loadItems();
  }

  return (
    <Panel
      title={title}
      right={<PillBadge label={`${visibleItems.length} registros`} />}
    >
      <div className="grid gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="grid gap-2 md:grid-cols-[minmax(220px,1fr)_190px]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, area o tipo"
              className="surface-input h-11 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
            />
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="surface-input h-11 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
            >
              <option value="">Todos los tipos</option>
              {itemTypes.map((type) => (
                <option key={type} value={type}>
                  {labelItemType(type)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowForm(true);
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand-primary px-4 text-sm font-semibold text-white transition hover:opacity-95"
          >
            <span className="material-symbols-rounded text-[20px]">add</span>
            Crear item
          </button>
        </div>

        {error ? (
          <p className="rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="overflow-hidden rounded-2xl border border-black/10">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="surface-subtle text-xs uppercase tracking-[0.12em] text-brand-gray">
              <tr>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Tipo</th>
                <th className="px-4 py-3 font-semibold">Area</th>
                <th className="px-4 py-3 font-semibold">Serial</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {loading ? (
                <tr>
                  <td className="px-4 py-6 text-brand-gray" colSpan={6}>
                    Cargando items...
                  </td>
                </tr>
              ) : visibleItems.length ? (
                visibleItems.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{item.nombre}</p>
                      {item.descripcion ? (
                        <p className="mt-1 text-xs text-brand-gray">
                          {item.descripcion}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-brand-gray">
                      {labelItemType(item.tipo_item)}
                    </td>
                    <td className="px-4 py-3 text-brand-gray">
                      {item.area?.name ?? areas.find((area) => area.id === item.area_id)?.name ?? item.area_id}
                    </td>
                    <td className="px-4 py-3 text-brand-gray">
                      {item.requiere_serial ? "Si" : "No"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.activo
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-danger/5 text-danger"
                      }`}>
                        {item.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setShowForm(true);
                          }}
                          className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeactivate(item)}
                          className="rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-black/5"
                        >
                          {item.activo ? "Desactivar" : "Activar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-4 py-6 text-brand-gray" colSpan={6}>
                    No hay items para los filtros seleccionados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm ? (
        <ItemFormModal
          areas={areas}
          item={editingItem}
          forcedAreaId={
            allowedAreaIds.size === 1 ? Array.from(allowedAreaIds)[0] : null
          }
          saving={saving}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
          onSubmit={handleSubmit}
        />
      ) : null}
    </Panel>
  );
}
