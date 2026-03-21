"use client";

import { useAdminData } from "@/hooks/use-admin-data";
import { useAdminBootstrap } from "@/features/admin/module/use-admin-bootstrap";
import { useAdminForms } from "@/features/admin/module/use-admin-forms";
import { useAdminOrganization } from "@/features/admin/module/use-admin-organization";
import { useAdminRolePermissions } from "@/features/admin/module/use-admin-role-permissions";
import type { AdminModuleContextValue } from "@/features/admin/module/types";
import { useAuthSessionContext } from "@/providers/auth-session-provider";
import { useFeedback } from "@/providers/feedback-provider";

export function useAdminModuleState(): AdminModuleContextValue {
  const feedback = useFeedback();
  const session = useAuthSessionContext();
  const {
    roles,
    cargos,
    users,
    load,
    clear,
    createRole,
    createUser,
    updateUser
  } = useAdminData();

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
    permissions,
    permissionsLoaded,
    getPermissionsByRoleId,
    getUnassignedPermissionsByRoleId,
    createPermissionForRole,
    createPermissionCatalog,
    updatePermissionCatalog,
    togglePermissionState,
    updateRoleCatalog,
    unassignPermissionFromRole,
    toggleRoleState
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
    updateGerencia,
    toggleGerenciaState,
    createArea,
    updateArea,
    toggleAreaState,
    createCargo,
    updateCargo,
    toggleCargoState,
    availableUserFormCargos
  } = useAdminOrganization({
    session,
    cargos,
    selectedGerenciaName: userForm.gerenciaName
  });

  function getRoleById(roleId: number) {
    return roles.find((role) => role.id === roleId) ?? null;
  }

  async function handleUpdateUser(
    userId: number,
    payload: { email?: string; full_name?: string; role_id?: number | null }
  ) {
    if (!session.authHeader || !session.canManageUsers) return;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: "Guardando cambios",
          description: "Estamos actualizando la informacion del usuario."
        },
        () => updateUser(session.authHeader!, userId, payload)
      );
      session.setNotice("Usuario actualizado.");
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el usuario"
      );
      throw err;
    }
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
    updateArea,
    updateCargo,
    updateGerencia,
    createPermissionCatalog,
    permissions,
    dataReady,
    toggleAreaState,
    toggleCargoState,
    toggleGerenciaState,
    togglePermissionState,
    getPermissionsByRoleId,
    getRoleById,
    handleCreateRole,
    handleCreateUser,
    handleUpdateUser,
    isRoot: session.isRoot,
    loading: session.loading,
    permissionsLoaded,
    roleForm,
    gerencias,
    roles,
    updatePermissionCatalog,
    updateRoleCatalog,
    selectRole,
    selectUserFormGerencia,
    session,
    setRoleForm,
    setUserForm,
    createPermissionForRole,
    toggleRoleState,
    getUnassignedPermissionsByRoleId,
    unassignPermissionFromRole,
    availableUserFormCargos,
    userForm,
    users
  };
}
