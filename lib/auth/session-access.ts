import type { Permission } from "@/lib/types/permission";
import type { UserSession } from "@/lib/types/user";

const ROLE_READ_PERMISSIONS = ["roles.read", "permissions.read"] as const;
const ROLE_MANAGE_PERMISSIONS = [
  "roles.create",
  "roles.update",
  "roles.delete"
] as const;
const PERMISSION_MANAGE_PERMISSIONS = [
  "permissions.create",
  "permissions.update",
  "permissions.delete"
] as const;
const USER_READ_PERMISSIONS = ["users.read"] as const;
const USER_MANAGE_PERMISSIONS = [
  "users.create",
  "users.update",
  "users.delete"
] as const;
const ORGANIZATION_READ_PERMISSIONS = [
  "gerencias.read",
  "areas.read",
  "cargos.read"
] as const;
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
  canManageRoleCatalog: boolean;
  canManagePermissionCatalog: boolean;
  canReadUsers: boolean;
  canManageUsers: boolean;
  canReadOrganization: boolean;
  canManageRoles: boolean;
  canManageOrganization: boolean;
  canViewAdmin: boolean;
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
  const canReadRoles = hasAnyPermission(permissionNames, ROLE_READ_PERMISSIONS);
  const canManageRoleCatalog = hasAnyPermission(
    permissionNames,
    ROLE_MANAGE_PERMISSIONS
  );
  const canManagePermissionCatalog = hasAnyPermission(
    permissionNames,
    PERMISSION_MANAGE_PERMISSIONS
  );
  const canReadUsers = hasAnyPermission(permissionNames, USER_READ_PERMISSIONS);
  const canManageUsers = hasAnyPermission(permissionNames, USER_MANAGE_PERMISSIONS);
  const canReadOrganization = hasAnyPermission(
    permissionNames,
    ORGANIZATION_READ_PERMISSIONS
  );
  const canManageRoles = canManageRoleCatalog || canManagePermissionCatalog;
  const canManageOrganization = hasAnyPermission(
    permissionNames,
    ORGANIZATION_MANAGE_PERMISSIONS
  );
  const canViewAdmin =
    isRoot ||
    canReadRoles ||
    canManageRoles ||
    canReadUsers ||
    canManageUsers ||
    canReadOrganization ||
    canManageOrganization;

  return {
    permissionNames,
    isAuthenticated,
    isRoot,
    canReadRoles,
    canManageRoleCatalog,
    canManagePermissionCatalog,
    canReadUsers,
    canManageUsers,
    canReadOrganization,
    canManageRoles,
    canManageOrganization,
    canViewAdmin
  };
}
