"use client";

import type { PasoSeguimientoOnboarding } from "@/lib/types/jefe-area";

function formatRef(iso: string | null | undefined) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

type Props = {
  pasos: PasoSeguimientoOnboarding[] | undefined;
  variant?: "full" | "compact";
  getActionLabel?: (paso: PasoSeguimientoOnboarding) => string | null;
  onStepAction?: (paso: PasoSeguimientoOnboarding) => void;
};

export function OnboardingStepsTimeline({
  pasos,
  variant = "full",
  getActionLabel,
  onStepAction
}: Props) {
  const list = pasos ?? [];
  if (list.length === 0) return null;

  if (variant === "compact") {
    const title = list
      .map((p) => `${p.titulo}${p.en_curso ? " (en curso)" : ""}`)
      .join(" → ");
    return (
      <div
        className="flex items-center justify-center gap-1.5"
        title={title}
        aria-label={title}
      >
        {list.map((p) => {
          let dot = "bg-black/15";
          if (p.completado) dot = "bg-emerald-500";
          if (p.en_curso) dot = "bg-brand-primary ring-2 ring-brand-primary/25";
          return (
            <span
              key={p.clave}
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <ul className="grid gap-6">
      {list.map((p) => {
        const actionLabel = getActionLabel?.(p) ?? null;
        const isActionable = Boolean(actionLabel && onStepAction);
        return (
        <li
          key={p.clave}
          className={`group flex gap-4 rounded-2xl border p-3 transition ${
            isActionable
              ? "cursor-pointer border-brand-primary/10 hover:border-brand-primary/35 hover:bg-brand-primary/5 hover:shadow-sm"
              : "border-transparent"
          }`}
          title={isActionable ? "Click para gestionar esta etapa" : undefined}
          onClick={() => {
            if (isActionable) onStepAction?.(p);
          }}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              p.completado
                ? "bg-emerald-500 text-white"
                : p.en_curso
                  ? "bg-brand-primary text-white"
                  : "bg-black/10 text-black/40"
            }`}
          >
            {p.orden + 1}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{p.titulo}</p>
            <p className="mt-1 text-sm text-brand-gray">{p.descripcion}</p>
            {formatRef(p.fecha_referencia) ? (
              <p className="mt-2 text-xs text-black/45">
                Fecha de referencia: {formatRef(p.fecha_referencia)}
              </p>
            ) : null}
            {p.en_curso ? (
              <span className="mt-2 inline-block rounded-full bg-brand-primary/10 px-2 py-0.5 text-xs font-medium text-brand-primary">
                En curso
              </span>
            ) : null}
            {p.pendiente ? (
              <span className="mt-2 inline-block text-xs text-brand-gray">
                Pendiente
              </span>
            ) : null}
            {actionLabel ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onStepAction?.(p);
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-brand-primary/20 px-3 py-2 text-xs font-semibold text-brand-primary transition group-hover:bg-brand-primary/10"
              >
                <span className="material-symbols-rounded text-[18px]">touch_app</span>
                {actionLabel}
              </button>
            ) : null}
          </div>
        </li>
        );
      })}
    </ul>
  );
}
