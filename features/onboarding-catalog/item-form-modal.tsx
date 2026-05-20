"use client";

import { FormEvent, useEffect, useState } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";
import { Switch } from "@/components/ui/switch";
import type { Area } from "@/lib/types/user";
import {
  ITEM_TYPE_OPTIONS,
  labelItemType,
  type OnboardingItem,
  type OnboardingItemPayload
} from "@/lib/types/onboarding-catalog";

type ItemFormModalProps = {
  areas: Area[];
  item?: OnboardingItem | null;
  forcedAreaId?: number | null;
  saving?: boolean;
  onCancel: () => void;
  onSubmit: (payload: OnboardingItemPayload) => Promise<void>;
};

const EMPTY_FORM: OnboardingItemPayload = {
  nombre: "",
  descripcion: "",
  tipo_item: "hardware",
  requiere_serial: false,
  area_id: 0,
  activo: true
};

export function ItemFormModal({
  areas,
  item,
  forcedAreaId,
  saving = false,
  onCancel,
  onSubmit
}: ItemFormModalProps) {
  const [form, setForm] = useState<OnboardingItemPayload>(EMPTY_FORM);

  useEffect(() => {
    if (item) {
      setForm({
        nombre: item.nombre,
        descripcion: item.descripcion ?? "",
        tipo_item: item.tipo_item,
        requiere_serial: item.requiere_serial,
        area_id: item.area_id,
        activo: item.activo
      });
      return;
    }

    setForm({
      ...EMPTY_FORM,
      area_id: forcedAreaId ?? areas.find((area) => area.state)?.id ?? 0
    });
  }, [areas, forcedAreaId, item]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      ...form,
      nombre: form.nombre.trim(),
      descripcion: form.descripcion?.trim() || null,
      area_id: forcedAreaId ?? form.area_id
    });
  }

  return (
    <ModalSurface className="max-w-2xl" onBackdropClick={onCancel}>
      <form className="grid gap-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gray">
            Catalogo de items
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">
            {item ? "Editar item" : "Crear item"}
          </h2>
        </div>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Nombre</span>
          <input
            value={form.nombre}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, nombre: event.target.value }))
            }
            required
            className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
          />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Tipo</span>
            <select
              value={form.tipo_item}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  tipo_item: event.target.value
                }))
              }
              className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary"
            >
              {ITEM_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {labelItemType(type)}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Area responsable</span>
            <select
              value={forcedAreaId ?? form.area_id}
              disabled={Boolean(forcedAreaId)}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  area_id: Number(event.target.value)
                }))
              }
              required
              className="surface-input h-12 rounded-xl border px-3 outline-none focus:border-brand-primary disabled:opacity-70"
            >
              <option value="">Selecciona un area</option>
              {areas
                .filter((area) => area.state)
                .map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Descripcion</span>
          <textarea
            value={form.descripcion ?? ""}
            onChange={(event) =>
              setForm((previous) => ({
                ...previous,
                descripcion: event.target.value
              }))
            }
            rows={3}
            className="surface-input min-h-24 rounded-xl border px-3 py-2 outline-none focus:border-brand-primary"
          />
        </label>

        <div className="grid gap-3 md:grid-cols-2">
          <Switch
            checked={form.requiere_serial}
            onCheckedChange={(checked) =>
              setForm((previous) => ({
                ...previous,
                requiere_serial: checked
              }))
            }
            label="Requiere serial"
          />
          <Switch
            checked={form.activo}
            onCheckedChange={(checked) =>
              setForm((previous) => ({ ...previous, activo: checked }))
            }
            label="Activo"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-black/10 px-5 py-3 text-sm font-semibold text-ink transition hover:bg-black/5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !form.nombre.trim() || !(forcedAreaId ?? form.area_id)}
            className="rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>
    </ModalSurface>
  );
}
