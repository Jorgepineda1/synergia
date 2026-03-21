"use client";

import type { Dispatch, FormEvent, SetStateAction } from "react";
import { useEffect } from "react";

import { Field } from "@/components/ui/field";
import { MessageBanner } from "@/components/ui/message-banner";
import { ModalSurface } from "@/components/ui/modal-surface";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";
import type { UserEditorState } from "@/features/admin/users/types";

type EditUserFormProps = {
  selectedUser: UserRead;
  roles: Role[];
  form: UserEditorState;
  updating: boolean;
  error: string | null;
  notice: string | null;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onFormChange: Dispatch<SetStateAction<UserEditorState>>;
};

export function EditUserForm({
  selectedUser,
  roles,
  form,
  updating,
  error,
  notice,
  onCancel,
  onSubmit,
  onFormChange
}: EditUserFormProps) {
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onCancel]);

  return (
    <ModalSurface className="max-w-3xl" onBackdropClick={onCancel}>
      <form onSubmit={onSubmit} className="grid gap-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">
              Editar usuario
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              {selectedUser.full_name || selectedUser.username}
            </h2>
            <p className="mt-2 text-sm text-ink/78">
              {selectedUser.username} · Actualiza nombre, correo y rol.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar modal"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-danger/20 bg-danger/5 text-danger transition hover:bg-danger/10"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>

        {error ? <MessageBanner variant="error" message={error} /> : null}
        {notice ? <MessageBanner variant="success" message={notice} /> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Nombre completo"
            value={form.fullName}
            required={false}
            onChange={(value) =>
              onFormChange((previous) => ({ ...previous, fullName: value }))
            }
          />
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(value) =>
              onFormChange((previous) => ({ ...previous, email: value }))
            }
          />
        </div>

        <label className="grid gap-1 text-sm">
          <span className="font-medium text-black/70">Rol asignado</span>
          <select
            className="h-[42px] rounded-xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
            value={form.roleId ?? ""}
            onChange={(event) =>
              onFormChange((previous) => ({
                ...previous,
                roleId: event.target.value ? Number(event.target.value) : null
              }))
            }
            required
          >
            <option value="">Selecciona un rol</option>
            {roles.map((role) => (
              <option key={`edit-role-${role.id}`} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
          Este cambio no modifica contraseña ni cargo del usuario seleccionado.
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-black/10 bg-danger/5 px-4 py-2 text-sm font-semibold text-danger transition hover:border-danger/25 hover:bg-danger/10 hover:text-danger"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={updating}
            className="rounded-xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 hover:from-brand-primary/90 hover:to-brand-accent/90"
          >
            {updating ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </ModalSurface>
  );
}
