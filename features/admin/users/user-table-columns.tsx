"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import type { UserRead } from "@/lib/types/user";

type CreateUserColumnsParams = {
  canUpdateUsers: boolean;
  onEditUser: (user: UserRead) => void;
};

export function createUserColumns({
  canUpdateUsers,
  onEditUser
}: CreateUserColumnsParams): DataTableColumn<UserRead>[] {
  const columns: DataTableColumn<UserRead>[] = [
    {
      id: "usuario",
      header: "Usuario",
      cell: (user) => (
        <div>
          <p className="font-semibold text-ink">{user.username}</p>
          <p className="text-xs text-brand-gray">{user.full_name ?? "Sin nombre"}</p>
        </div>
      )
    },
    {
      id: "email",
      header: "Email",
      cell: (user) => user.email
    },
    {
      id: "rol",
      header: "Rol",
      cell: (user) => (
        <span className="rounded-full bg-brand-primary/10 px-2.5 py-1 text-xs font-semibold text-brand-primary">
          {user.role?.name ?? "Sin rol"}
        </span>
      )
    },
    {
      id: "estructura",
      header: "Estructura",
      mobileHeader: "Estruct.",
      cell: (user) => (
        <div className="text-sm text-brand-gray">
          <p>{user.cargo?.area.gerencia.name ?? "Sin gerencia"}</p>
          <p>{user.cargo?.area.name ?? "Sin area"}</p>
          <p className="font-medium text-ink">{user.cargo?.name ?? "Sin cargo"}</p>
        </div>
      )
    },
    {
      id: "estado",
      header: "Estado",
      cell: (user) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            user.state && user.is_active
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {user.state && user.is_active ? "Activo" : "Inactivo"}
        </span>
      )
    }
  ];

  if (!canUpdateUsers) {
    return columns;
  }

  return [
    ...columns,
    {
      id: "acciones",
      header: "Acciones",
      className: "text-center",
      cell: (user) => (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => onEditUser(user)}
            className="rounded-xl border border-brand-primary/20 px-3 py-2 text-sm font-semibold text-brand-primary transition hover:bg-brand-primary/5"
          >
            Editar
          </button>
        </div>
      )
    }
  ];
}
