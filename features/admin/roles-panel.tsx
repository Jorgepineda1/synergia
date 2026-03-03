"use client";

import type { FormEvent } from "react";

import { PillBadge } from "@/components/ui/pill-badge";
import { Panel } from "@/components/ui/panel";
import { SimpleTable } from "@/components/ui/simple-table";
import type { Role } from "@/lib/types/role";

export function RolesPanel({
  roles,
  isRoot,
  loading,
  roleForm,
  setRoleForm,
  onCreateRole
}: {
  roles: Role[];
  isRoot: boolean;
  loading: boolean;
  roleForm: { name: string; description: string };
  setRoleForm: React.Dispatch<React.SetStateAction<{ name: string; description: string }>>;
  onCreateRole: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Panel title="Roles" right={<PillBadge label={`${roles.length} registros`} />}>
      <SimpleTable
        headers={["ID", "Nombre", "Descripcion", "Estado"]}
        rows={roles.map((role) => [
          String(role.id),
          role.name,
          role.description ?? "-",
          role.state ? "Activo" : "Inactivo"
        ])}
      />

      {isRoot ? (
        <form
          onSubmit={onCreateRole}
          className="mt-5 grid gap-3 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-4"
        >
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-brand.gray">
            Crear rol
          </h3>
          <input
            placeholder="Nombre (ej. SG_OPERATOR)"
            className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-brand.primary"
            value={roleForm.name}
            onChange={(event) =>
              setRoleForm((prev) => ({ ...prev, name: event.target.value }))
            }
            required
          />
          <input
            placeholder="Descripcion"
            className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:border-brand.primary"
            value={roleForm.description}
            onChange={(event) =>
              setRoleForm((prev) => ({ ...prev, description: event.target.value }))
            }
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            Crear rol
          </button>
        </form>
      ) : null}
    </Panel>
  );
}
