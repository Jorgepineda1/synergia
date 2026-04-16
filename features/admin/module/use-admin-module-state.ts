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
    loading: dataLoading,
    roles,
    cargos,
    users,
    employees,
    load,
    clear,
    createRole,
    createUser,
    updateUser,
    updateEmployee,
    deactivateEmployee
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
    roles,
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
    payload: import("@/lib/services/admin").UpdateUserPayload
  ) {
    if (!session.authHeader || !session.canUpdateUsers) return;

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

  async function handleUpdateEmployee(
    employeeId: number,
    payload: import("@/lib/types/employee").EmployeeUpdatePayload
  ) {
    if (!session.authHeader || !session.canUpdateEmployees) return;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: payload.state ? "Activando empleado" : "Actualizando empleado",
          description: "Estamos sincronizando el estado del empleado."
        },
        () => updateEmployee(session.authHeader!, employeeId, payload)
      );
      session.setNotice(payload.state ? "Empleado activado." : "Empleado actualizado.");
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el empleado"
      );
      throw err;
    }
  }

  async function handleDeactivateEmployee(
    employee: import("@/lib/types/employee").Employee
  ) {
    if (!session.authHeader || !session.canDeleteEmployees) return;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: "Desactivando empleado",
          description: "Estamos actualizando el estado del empleado."
        },
        () => deactivateEmployee(session.authHeader!, employee.id)
      );
      session.setNotice(`Empleado ${employee.nombre} desactivado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo desactivar el empleado"
      );
      throw err;
    }
  }

  return {
    areas,
    cargos: cargosState,
    employees,
    canManage:
      session.canCreateRoles ||
      session.canUpdateRoles ||
      session.canCreatePermissions ||
      session.canUpdatePermissions ||
      session.canCreateUsers ||
      session.canUpdateUsers ||
      session.canCreateGerencias ||
      session.canUpdateGerencias ||
      session.canCreateAreas ||
      session.canUpdateAreas ||
      session.canCreateCargos ||
      session.canUpdateCargos ||
      session.canUpdateEmployees ||
      session.canDeleteEmployees,
    canCreateRoles: session.canCreateRoles,
    canUpdateRoles: session.canUpdateRoles,
    canCreatePermissions: session.canCreatePermissions,
    canUpdatePermissions: session.canUpdatePermissions,
    canCreateUsers: session.canCreateUsers,
    canUpdateUsers: session.canUpdateUsers,
    canUpdateEmployees: session.canUpdateEmployees,
    canDeleteEmployees: session.canDeleteEmployees,
    canCreateGerencias: session.canCreateGerencias,
    canUpdateGerencias: session.canUpdateGerencias,
    canCreateAreas: session.canCreateAreas,
    canUpdateAreas: session.canUpdateAreas,
    canCreateCargos: session.canCreateCargos,
    canUpdateCargos: session.canUpdateCargos,
    canManageOrganization: session.canManageOrganization,
    canManageRoles: session.canManageRoles,
    canManageUsers: session.canManageUsers,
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
    handleDeactivateEmployee,
    handleUpdateEmployee,
    handleUpdateUser,
    isRoot: session.isRoot,
    loading: session.loading,
    dataLoading,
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
