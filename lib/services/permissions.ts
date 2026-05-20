import { apiFetch } from "@/lib/http";
import type { Page } from "@/lib/types/pagination";
import {
  isRealPermissionName,
  normalizePermission,
  type Permission
} from "@/lib/types/permission";

function buildPermissionsPath({
  roleIds,
  includeInactive
}: {
  roleIds?: number[];
  includeInactive?: boolean;
}) {
  const query = new URLSearchParams();

  for (const roleId of roleIds ?? []) {
    query.append("role_ids", String(roleId));
  }

  const basePath = includeInactive ? "/api/permissions/all" : "/api/permissions/";
  const search = query.toString();

  return search ? `${basePath}?${search}` : basePath;
}

export async function listCurrentPermissions(authHeader: string) {
  const response = await apiFetch<Page<Permission>>(
    "/api/permissions/current",
    undefined,
    authHeader
  );

  return {
    ...response,
    items: response.items
      .map(normalizePermission)
      .filter((permission) => isRealPermissionName(permission.name))
  };
}

export async function listPermissionsByRole(
  authHeader: string,
  roleId: number,
  includeInactive = true
) {
  const response = await apiFetch<Page<Permission>>(
    buildPermissionsPath({ roleIds: [roleId], includeInactive }),
    undefined,
    authHeader
  );

  return {
    ...response,
    items: response.items
      .map(normalizePermission)
      .filter((permission) => isRealPermissionName(permission.name))
  };
}

export function deletePermission(authHeader: string, permissionId: number) {
  return apiFetch<void>(
    `/api/permissions/${permissionId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}
