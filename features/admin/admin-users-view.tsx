"use client";

import { UsersPanel } from "@/features/admin/users-panel";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";

export function AdminUsersView() {
  const {
    availableUserFormCargos,
    cargos,
    employees,
    gerencias,
    handleCreateUser,
    handleUpdateUser,
    dataLoading,
    loading,
    roles,
    selectRole,
    selectUserFormGerencia,
    setUserForm,
    userForm,
    users,
    canCreateUsers,
    canUpdateUsers
  } = useAdminModuleContext();

  return (
    <UsersPanel
      users={users}
      employees={employees}
      roles={roles}
      gerencias={gerencias}
      cargos={cargos}
      availableCargos={availableUserFormCargos}
      canCreateUsers={canCreateUsers}
      canUpdateUsers={canUpdateUsers}
      loading={loading}
      dataLoading={dataLoading}
      userForm={userForm}
      setUserForm={setUserForm}
      onCreateUser={handleCreateUser}
      onUpdateUser={handleUpdateUser}
      onSelectRole={selectRole}
      onSelectGerencia={selectUserFormGerencia}
    />
  );
}
