"use client";

import { useAdminData } from "@/hooks/use-admin-data";
import { useAdminBootstrap } from "@/features/admin/module/use-admin-bootstrap";
import { useAdminForms } from "@/features/admin/module/use-admin-forms";
import { useAdminOrganization } from "@/features/admin/module/use-admin-organization";
import { useAdminRolePermissions } from "@/features/admin/module/use-admin-role-permissions";
import type { AdminModuleContextValue } from "@/features/admin/module/types";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function useAdminModuleState(): AdminModuleContextValue {
  const session = useAuthSessionContext();
  const { roles, cargos, users, load, clear, createRole, createUser } = useAdminData();

  const { dataReady } = useAdminBootstrap({
    session,
    clear,
    load
  });

  const {
    roleForm,
    setRoleForm,
    userForm,
    setUserForm,
    handleCreateRole,
    handleCreateUser,
    selectRole,
    selectUserFormGerencia
  } = useAdminForms({
    session,
    createRole,
    createUser
  });

  const {
    permissionsLoaded,
    getPermissionsByRoleId,
    getUnassignedPermissionsByRoleId,
    createPermissionForRole,
    unassignPermissionFromRole,
    deactivateRole
  } = useAdminRolePermissions({
    session,
    roles,
    load
  });

  const {
    gerencias,
    areas,
    cargos: cargosState,
    createGerencia,
    deactivateGerencia,
    createArea,
    deactivateArea,
    createCargo,
    deactivateCargo,
    availableUserFormCargos
  } = useAdminOrganization({
    session,
    cargos,
    selectedGerenciaName: userForm.gerenciaName
  });

  function getRoleById(roleId: number) {
    return roles.find((role) => role.id === roleId) ?? null;
  }

  return {
    areas,
    cargos: cargosState,
    canManage: session.isRoot,
    canManageOrganization: session.isRoot && session.canManageOrganization,
    canManageRoles: session.isRoot && session.canManageRoles,
    canManageUsers: session.isRoot && session.canManageUsers,
    createArea,
    createCargo,
    createGerencia,
    dataReady,
    deactivateArea,
    deactivateCargo,
    deactivateGerencia,
    getPermissionsByRoleId,
    getRoleById,
    handleCreateRole,
    handleCreateUser,
    isRoot: session.isRoot,
    loading: session.loading,
    permissionsLoaded,
    roleForm,
    gerencias,
    roles,
    selectRole,
    selectUserFormGerencia,
    session,
    setRoleForm,
    setUserForm,
    createPermissionForRole,
    deactivateRole,
    getUnassignedPermissionsByRoleId,
    unassignPermissionFromRole,
    availableUserFormCargos,
    userForm,
    users
  };
}
