"use client";

import type { FormEvent } from "react";
import { useEffect } from "react";

import { ModalSurface } from "@/components/ui/modal-surface";
import type { CargoFormState } from "@/features/admin/organization/types";
import type { Area } from "@/lib/types/user";

type CargoFormModalProps = {
  form: CargoFormState;
  areas: Area[];
  title: string;
  submitLabel: string;
  onChange: React.Dispatch<React.SetStateAction<CargoFormState>>;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function CargoFormModal({
  form,
  areas,
  title,
  submitLabel,
  onChange,
  onClose,
  onSubmit
}: CargoFormModalProps) {
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  return (
    <ModalSurface className="max-w-2xl" onBackdropClick={onClose}>
      <form onSubmit={onSubmit} className="grid gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">
              Estructura organizacional
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-danger/20 bg-danger/5 text-danger transition hover:bg-danger/10"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>

        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Nombre del cargo</span>
            <input
              value={form.name}
              onChange={(event) =>
                onChange((previous) => ({ ...previous, name: event.target.value }))
              }
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Descripcion</span>
            <input
              value={form.description}
              onChange={(event) =>
                onChange((previous) => ({
                  ...previous,
                  description: event.target.value
                }))
              }
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Area asociada</span>
            <select
              value={form.areaId}
              onChange={(event) =>
                onChange((previous) => ({
                  ...previous,
                  areaId: event.target.value
                }))
              }
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
              required
            >
              <option value="">Selecciona un area</option>
              {areas.map((area) => (
                <option key={`cargo-modal-area-${area.id}`} value={area.id}>
                  {area.name} · {area.gerencia.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-danger/25 hover:bg-danger/5 hover:text-danger"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50]"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </ModalSurface>
  );
}
