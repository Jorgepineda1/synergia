"use client";

import { UsersPanel } from "@/features/admin/users-panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

export function AdminUsersView() {
  const {
    availableUserFormCargos,
    cargos,
    gerencias,
    handleCreateUser,
    handleUpdateUser,
    loading,
    roles,
    selectRole,
    selectUserFormGerencia,
    setUserForm,
    userForm,
    users,
    canManageUsers
  } = useAdminModuleContext();

  return (
    <UsersPanel
      users={users}
      roles={roles}
      gerencias={gerencias}
      availableCargos={availableUserFormCargos}
      canManageUsers={canManageUsers}
      loading={loading}
      userForm={userForm}
      setUserForm={setUserForm}
      onCreateUser={handleCreateUser}
      onUpdateUser={handleUpdateUser}
      onSelectRole={selectRole}
      onSelectGerencia={selectUserFormGerencia}
    />
  );
}
