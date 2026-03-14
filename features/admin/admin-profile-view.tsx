"use client";

import { useState, useRef, useEffect } from "react";

import { ProfileFormCard } from "@/features/admin/profile-form-card";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Panel } from "@/components/ui/panel";
import { PillBadge } from "@/components/ui/pill-badge";
import type { UserRead } from "@/lib/types/user";

export function AdminProfileView() {
  const { users, loading } = useAdminModuleContext();
  const [selectedUser, setSelectedUser] = useState<UserRead | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const formRef = useRef<{ submit: () => void }>(null);

  // Update selectedUser when users array changes to keep reference current
  useEffect(() => {
    if (selectedUser) {
      const updatedUser = users.find(u => u.id === selectedUser.id);
      if (updatedUser && updatedUser !== selectedUser) {
        setSelectedUser(updatedUser);
      }
    }
  }, [users, selectedUser]);

  const handleSelectUser = (user: UserRead) => {
    setSelectedUser(user);
    setHasChanges(false); // Reset changes when selecting a new user
  };

  const userColumns: DataTableColumn<UserRead>[] = [
    {
      id: "seleccionar",
      header: "Seleccionar",
      cell: (user) => (
        <input
          type="checkbox"
          checked={selectedUser?.id === user.id}
          onChange={() => handleSelectUser(user)}
          className="rounded border-brand.gray/20 text-brand.primary focus:ring-brand.primary cursor-pointer"
        />
      )
    },
    {
      id: "usuario",
      header: "Usuario",
      cell: (user) => (
        <div>
          <p className="font-semibold text-ink">{user.username}</p>
          <p className="text-xs text-brand.gray">{user.full_name ?? "Sin nombre"}</p>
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
        <span className="rounded-full bg-brand.primary/10 px-2.5 py-1 text-xs font-semibold text-brand.primary">
          {user.role?.name ?? "Sin rol"}
        </span>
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
    },
    {
      id: "acciones",
      header: "Acciones",
      cell: (user) => (
        <button
          onClick={() => handleSelectUser(user)}
          className="rounded-lg bg-brand.primary px-3 py-1 text-xs font-semibold text-white hover:bg-brand.primary/90"
        >
          Editar
        </button>
      )
    }
  ];

  return (
    <div className="grid gap-6">
      <Panel title="Modificar Perfil" right={<PillBadge label={`${users.length} usuarios`} />}>
        {!selectedUser ? (
          <div className="space-y-4">
            <p className="text-sm text-brand.gray">
              Selecciona un usuario para modificar su perfil
            </p>
            <DataTable
              columns={userColumns}
              rows={users}
              rowKey={(user) => user.id}
              initialPageSize={10}
              emptyMessage="No hay usuarios disponibles."
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-ink">
                Editando perfil de: {selectedUser.username}
              </h3>
              <div className="flex gap-2">
                {hasChanges && (
                  <button
                    onClick={() => formRef.current?.submit()}
                    className="rounded-lg bg-brand.primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand.primary/90"
                  >
                    Guardar Cambios
                  </button>
                )}
                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-lg border border-brand.gray/20 px-3 py-2 text-sm text-brand.gray hover:bg-brand.gray/5"
                >
                  ← Volver a lista
                </button>
              </div>
            </div>
            <ProfileFormCard ref={formRef} user={selectedUser} onChangesDetected={setHasChanges} />
          </div>
        )}
      </Panel>
    </div>
  );
}