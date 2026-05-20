"use client";

import { FormEvent, useState } from "react";
import { ModalSurface } from "@/components/ui/modal-surface";
import type { Area } from "@/lib/types/user";
import type { CreateSolicitudPayload } from "@/lib/types/solicitud";

type AreaOperatorRequestCreateModalProps = {
  areas: Area[];
  saving?: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateSolicitudPayload) => Promise<void>;
};

export function AreaOperatorRequestCreateModal({
  areas,
  saving = false,
  onCancel,
  onSubmit
}: AreaOperatorRequestCreateModalProps) {
  const [areaId, setAreaId] = useState<number>(0);
  const [descripcion, setDescripcion] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      area_id: areaId,
      descripcion: descripcion.trim() || null,
      fecha_limite: fechaLimite || null
    });
  }

  return (
    <ModalSurface className="max-w-2xl" onBackdropClick={onCancel}>
      <form className="grid gap-5" onSubmit={handleSubmit}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gray">
            Nueva solicitud
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">
            Crear solicitud para operador de área
          </h2>
          <p className="mt-1 text-sm text-brand-gray">
            Elige el área responsable y crea la solicitud para que el operador de esa área la gestione.
          </p>
        </div>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Área responsable</span>
          <select
            value={areaId}
            onChange={(event) => setAreaId(Number(event.target.value))}
            required
            className="surface-input h-12 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
          >
            <option value="">Selecciona un área</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name} · {area.gerencia.name}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Descripción</span>
          <textarea
            value={descripcion}
            onChange={(event) => setDescripcion(event.target.value)}
            rows={4}
            placeholder="Descripción opcional para la solicitud"
            className="surface-input min-h-[110px] rounded-xl border px-3 py-3 text-sm outline-none focus:border-brand-primary"
          />
        </label>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Fecha límite</span>
          <input
            type="date"
            value={fechaLimite}
            onChange={(event) => setFechaLimite(event.target.value)}
            className="surface-input h-12 rounded-xl border px-3 text-sm outline-none focus:border-brand-primary"
          />
        </label>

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
            disabled={saving || !areaId}
            className="rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "Creando solicitud..." : "Crear solicitud"}
          </button>
        </div>
      </form>
    </ModalSurface>
  );
}
