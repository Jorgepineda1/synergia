import type { Dispatch, SetStateAction } from "react";

import type { GerenciaFormState } from "@/features/admin/organization/types";

export function GerenciaForm({
  form,
  setForm,
  onSubmit
}: {
  form: GerenciaFormState;
  setForm: Dispatch<SetStateAction<GerenciaFormState>>;
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4 md:grid-cols-[0.8fr_1.2fr_auto]"
    >
      <input
        value={form.name}
        onChange={(event) =>
          setForm((previous) => ({
            ...previous,
            name: event.target.value
          }))
        }
        placeholder="Nombre de la gerencia"
        className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
        required
      />
      <input
        value={form.description}
        onChange={(event) =>
          setForm((previous) => ({
            ...previous,
            description: event.target.value
          }))
        }
        placeholder="Descripcion"
        className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
      />
      <button
        type="submit"
        className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
      >
        Agregar
      </button>
    </form>
  );
}
