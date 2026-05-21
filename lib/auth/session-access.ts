import { userWorksInServiciosGenerales } from "@/lib/servicios-generales";
import type { Permission } from "@/lib/types/permission";
import type { UserSession } from "@/lib/types/user";

const HR_ALLOWED_ROLES = ["ROOT", "RRHH"] as const;
const ADMIN_ALLOWED_ROLES = ["ROOT"] as const;
const AREA_OPERATOR_ALLOWED_ROLES = ["ROOT", "OPERADOR_AREA"] as const;
const JEFE_AREA_ALLOWED_ROLES = ["ROOT", "JEFE_INMEDIATO"] as const;
const ROLE_READ_PERMISSIONS = ["roles.read", "permissions.read"] as const;
const ROLE_CREATE_PERMISSIONS = ["roles.create"] as const;
const ROLE_UPDATE_PERMISSIONS = ["roles.update"] as const;
const ROLE_DELETE_PERMISSIONS = ["roles.delete"] as const;
const ROLE_MANAGE_PERMISSIONS = [
  "roles.create",
  "roles.update",
  "roles.delete"
] as const;
const PERMISSION_READ_PERMISSIONS = ["permissions.read"] as const;
const PERMISSION_CREATE_PERMISSIONS = ["permissions.create"] as const;
const PERMISSION_UPDATE_PERMISSIONS = ["permissions.update"] as const;
const PERMISSION_DELETE_PERMISSIONS = ["permissions.delete"] as const;
const PERMISSION_MANAGE_PERMISSIONS = [
  "permissions.create",
  "permissions.update",
  "permissions.delete"
] as const;
const USER_READ_PERMISSIONS = ["users.read"] as const;
const USER_CREATE_PERMISSIONS = ["users.create"] as const;
const USER_UPDATE_PERMISSIONS = ["users.update"] as const;
const USER_DELETE_PERMISSIONS = ["users.delete"] as const;
const USER_MANAGE_PERMISSIONS = [
  "users.create",
  "users.update",
  "users.delete"
] as const;
const EMPLOYEE_READ_PERMISSIONS = ["empleados.read"] as const;
const EMPLOYEE_CREATE_PERMISSIONS = ["empleados.create"] as const;
const EMPLOYEE_UPDATE_PERMISSIONS = ["empleados.update"] as const;
const EMPLOYEE_DELETE_PERMISSIONS = ["empleados.delete"] as const;
const EMPLOYEE_MANAGE_PERMISSIONS = [
  "empleados.create",
  "empleados.update",
  "empleados.delete"
] as const;
const PROCESS_READ_PERMISSIONS = ["procesos.read"] as const;
const PROCESS_CREATE_PERMISSIONS = ["procesos.create"] as const;
const PROCESS_UPDATE_PERMISSIONS = ["procesos.update"] as const;
const PROCESS_DELETE_PERMISSIONS = ["procesos.delete"] as const;
const PROCESS_MANAGE_PERMISSIONS = [
  "procesos.create",
  "procesos.update",
  "procesos.delete"
] as const;
const PUESTO_READ_PERMISSIONS = ["puestos.read"] as const;
const PUESTO_ASSIGN_PERMISSIONS = ["puestos.assign"] as const;
const ORGANIZATION_READ_PERMISSIONS = [
  "gerencias.read",
  "areas.read",
  "cargos.read"
] as const;
const GERENCIA_CREATE_PERMISSIONS = ["gerencias.create"] as const;
const GERENCIA_UPDATE_PERMISSIONS = ["gerencias.update", "gerencias.delete"] as const;
const AREA_CREATE_PERMISSIONS = ["areas.create"] as const;
const AREA_UPDATE_PERMISSIONS = ["areas.update", "areas.delete"] as const;
const CARGO_CREATE_PERMISSIONS = ["cargos.create"] as const;
const CARGO_UPDATE_PERMISSIONS = ["cargos.update", "cargos.delete"] as const;
const ORGANIZATION_MANAGE_PERMISSIONS = [
  "gerencias.create",
  "gerencias.update",
  "gerencias.delete",
  "areas.create",
  "areas.update",
  "areas.delete",
  "cargos.create",
  "cargos.update",
  "cargos.delete"
] as const;

export type AuthSessionAccess = {
  permissionNames: Set<string>;
  isAuthenticated: boolean;
  isRoot: boolean;
  canReadRoles: boolean;
  canCreateRoles: boolean;
  canUpdateRoles: boolean;
  canDeleteRoles: boolean;
  canManageRoleCatalog: boolean;
  canReadPermissions: boolean;
  canCreatePermissions: boolean;
  canUpdatePermissions: boolean;
  canDeletePermissions: boolean;
  canManagePermissionCatalog: boolean;
  canReadUsers: boolean;
  canCreateUsers: boolean;
  canUpdateUsers: boolean;
  canDeleteUsers: boolean;
  canManageUsers: boolean;
  canReadEmployees: boolean;
  canCreateEmployees: boolean;
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  canManageEmployees: boolean;
  canReadProcesses: boolean;
  canCreateProcesses: boolean;
  canUpdateProcesses: boolean;
  canDeleteProcesses: boolean;
  canManageProcesses: boolean;
  canViewHr: boolean;
  canReadPuestos: boolean;
  canAssignPuestos: boolean;
  canViewSgPuestos: boolean;
  canViewAreaOperator: boolean;
  canReadOrganization: boolean;
  canCreateGerencias: boolean;
  canUpdateGerencias: boolean;
  canCreateAreas: boolean;
  canUpdateAreas: boolean;
  canCreateCargos: boolean;
  canUpdateCargos: boolean;
  canManageRoles: boolean;
  canManageOrganization: boolean;
  canViewAdmin: boolean;
  canViewJefeArea: boolean;
  canEditEspecificacionesOnboarding: boolean;
};

type DeriveSessionAccessParams = {
  authHeader: string | null;
  currentUser: UserSession | null;
  permissions: Permission[];
};

function hasAnyPermission(
  permissionNames: Set<string>,
  requiredPermissions: readonly string[]
) {
  return requiredPermissions.some((permission) => permissionNames.has(permission));
}

function hasAnyRole(
  currentUser: UserSession | null,
  allowedRoles: readonly string[]
) {
  const roleName = currentUser?.role?.name ?? null;
  return roleName ? allowedRoles.includes(roleName) : false;
}

export function getPermissionNames(permissions: Permission[]) {
  return new Set(
    permissions
      .filter((permission) => permission.state)
      .map((permission) => permission.name)
  );
}

export function deriveSessionAccess({
  authHeader,
  currentUser,
  permissions
}: DeriveSessionAccessParams): AuthSessionAccess {
  const permissionNames = getPermissionNames(permissions);
  const isAuthenticated = Boolean(authHeader && currentUser);
  const isRoot = currentUser?.role?.name === "ROOT";
  const hasHrRole = hasAnyRole(currentUser, HR_ALLOWED_ROLES);
  const hasAdminRole = hasAnyRole(currentUser, ADMIN_ALLOWED_ROLES);
  const canReadRoles = hasAnyPermission(permissionNames, ROLE_READ_PERMISSIONS);
  const canCreateRoles = hasAnyPermission(permissionNames, ROLE_CREATE_PERMISSIONS);
  const canUpdateRoles = hasAnyPermission(permissionNames, ROLE_UPDATE_PERMISSIONS);
  const canDeleteRoles = hasAnyPermission(permissionNames, ROLE_DELETE_PERMISSIONS);
  const canManageRoleCatalog = hasAnyPermission(
    permissionNames,
    ROLE_MANAGE_PERMISSIONS
  );
  const canReadPermissions = hasAnyPermission(
    permissionNames,
    PERMISSION_READ_PERMISSIONS
  );
  const canCreatePermissions = hasAnyPermission(
    permissionNames,
    PERMISSION_CREATE_PERMISSIONS
  );
  const canUpdatePermissions = hasAnyPermission(
    permissionNames,
    PERMISSION_UPDATE_PERMISSIONS
  );
  const canDeletePermissions = hasAnyPermission(
    permissionNames,
    PERMISSION_DELETE_PERMISSIONS
  );
  const canManagePermissionCatalog = hasAnyPermission(
    permissionNames,
    PERMISSION_MANAGE_PERMISSIONS
  );
  const canReadUsers = hasAnyPermission(permissionNames, USER_READ_PERMISSIONS);
  const canCreateUsers = hasAnyPermission(permissionNames, USER_CREATE_PERMISSIONS);
  const canUpdateUsers = hasAnyPermission(permissionNames, USER_UPDATE_PERMISSIONS);
  const canDeleteUsers = hasAnyPermission(permissionNames, USER_DELETE_PERMISSIONS);
  const canManageUsers = hasAnyPermission(permissionNames, USER_MANAGE_PERMISSIONS);
  const canReadEmployees = hasAnyPermission(
    permissionNames,
    EMPLOYEE_READ_PERMISSIONS
  );
  const canCreateEmployees = hasAnyPermission(
    permissionNames,
    EMPLOYEE_CREATE_PERMISSIONS
  );
  const canUpdateEmployees = hasAnyPermission(
    permissionNames,
    EMPLOYEE_UPDATE_PERMISSIONS
  );
  const canDeleteEmployees = hasAnyPermission(
    permissionNames,
    EMPLOYEE_DELETE_PERMISSIONS
  );
  const canManageEmployees = hasAnyPermission(
    permissionNames,
    EMPLOYEE_MANAGE_PERMISSIONS
  );
  const canReadProcesses = hasAnyPermission(
    permissionNames,
    PROCESS_READ_PERMISSIONS
  );
  const canCreateProcesses = hasAnyPermission(
    permissionNames,
    PROCESS_CREATE_PERMISSIONS
  );
  const canUpdateProcesses = hasAnyPermission(
    permissionNames,
    PROCESS_UPDATE_PERMISSIONS
  );
  const canDeleteProcesses = hasAnyPermission(
    permissionNames,
    PROCESS_DELETE_PERMISSIONS
  );
  const canManageProcesses = hasAnyPermission(
    permissionNames,
    PROCESS_MANAGE_PERMISSIONS
  );
  const canViewHr = hasHrRole;
  const canReadPuestos =
    isRoot ||
    canViewHr ||
    hasAnyPermission(permissionNames, PUESTO_READ_PERMISSIONS) ||
    (hasAnyRole(currentUser, AREA_OPERATOR_ALLOWED_ROLES) &&
      userWorksInServiciosGenerales(currentUser));
  const canAssignPuestos =
    isRoot ||
    canViewHr ||
    hasAnyPermission(permissionNames, PUESTO_ASSIGN_PERMISSIONS);
  const canViewSgPuestos =
    canReadPuestos ||
    (hasAnyRole(currentUser, AREA_OPERATOR_ALLOWED_ROLES) &&
      userWorksInServiciosGenerales(currentUser));
  const canViewAreaOperator = hasAnyRole(currentUser, AREA_OPERATOR_ALLOWED_ROLES);
  const canViewJefeArea = hasAnyRole(currentUser, JEFE_AREA_ALLOWED_ROLES);
  const canEditEspecificacionesOnboarding = canViewJefeArea;
  const canReadOrganization = hasAnyPermission(
    permissionNames,
    ORGANIZATION_READ_PERMISSIONS
  );
  const canCreateGerencias = hasAnyPermission(
    permissionNames,
    GERENCIA_CREATE_PERMISSIONS
  );
  const canUpdateGerencias = hasAnyPermission(
    permissionNames,
    GERENCIA_UPDATE_PERMISSIONS
  );
  const canCreateAreas = hasAnyPermission(permissionNames, AREA_CREATE_PERMISSIONS);
  const canUpdateAreas = hasAnyPermission(permissionNames, AREA_UPDATE_PERMISSIONS);
  const canCreateCargos = hasAnyPermission(permissionNames, CARGO_CREATE_PERMISSIONS);
  const canUpdateCargos = hasAnyPermission(permissionNames, CARGO_UPDATE_PERMISSIONS);
  const canManageRoles = canManageRoleCatalog || canManagePermissionCatalog;
  const canManageOrganization = hasAnyPermission(
    permissionNames,
    ORGANIZATION_MANAGE_PERMISSIONS
  );
  const canViewAdmin = hasAdminRole;

  return {
    permissionNames,
    isAuthenticated,
    isRoot,
    canReadRoles,
    canCreateRoles,
    canUpdateRoles,
    canDeleteRoles,
    canManageRoleCatalog,
    canReadPermissions,
    canCreatePermissions,
    canUpdatePermissions,
    canDeletePermissions,
    canManagePermissionCatalog,
    canReadUsers,
    canCreateUsers,
    canUpdateUsers,
    canDeleteUsers,
    canManageUsers,
    canReadEmployees,
    canCreateEmployees,
    canUpdateEmployees,
    canDeleteEmployees,
    canManageEmployees,
    canReadProcesses,
    canCreateProcesses,
    canUpdateProcesses,
    canDeleteProcesses,
    canManageProcesses,
    canViewHr,
    canReadPuestos,
    canAssignPuestos,
    canViewSgPuestos,
    canViewAreaOperator,
    canReadOrganization,
    canCreateGerencias,
    canUpdateGerencias,
    canCreateAreas,
    canUpdateAreas,
    canCreateCargos,
    canUpdateCargos,
    canManageRoles,
    canManageOrganization,
    canViewAdmin,
    canViewJefeArea,
    canEditEspecificacionesOnboarding
  };
}
