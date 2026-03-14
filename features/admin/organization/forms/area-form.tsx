import type { Dispatch, SetStateAction } from "react";

import type { AreaFormState } from "@/features/admin/organization/types";
import type { Gerencia } from "@/lib/types/user";

export function AreaForm({
  form,
  gerencias,
  setForm,
  onSubmit
}: {
  form: AreaFormState;
  gerencias: Gerencia[];
  setForm: Dispatch<SetStateAction<AreaFormState>>;
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mt-6 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4 md:grid-cols-[1fr_1fr_auto]"
    >
      <input
        value={form.name}
        onChange={(event) =>
          setForm((previous) => ({ ...previous, name: event.target.value }))
        }
        placeholder="Nombre del area"
        className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
        required
      />
      <select
        value={form.gerenciaId}
        onChange={(event) =>
          setForm((previous) => ({
            ...previous,
            gerenciaId: event.target.value
          }))
        }
        className="rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand.primary"
        required
      >
        <option value="">Selecciona una gerencia</option>
        {gerencias
          .filter((gerencia) => gerencia.state)
          .map((gerencia) => (
            <option key={`area-gerencia-${gerencia.id}`} value={gerencia.id}>
              {gerencia.name}
            </option>
          ))}
      </select>
      <button
        type="submit"
        className="rounded-xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-2 text-sm font-semibold text-white"
      >
        Agregar
      </button>
    </form>
  );
}
