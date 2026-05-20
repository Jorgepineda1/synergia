import { apiFetch } from "@/lib/http";
import type { Cargo } from "@/lib/types/cargo";
import type { Page } from "@/lib/types/pagination";
import {
  isRealPermissionName,
  normalizePermission,
  type Permission
} from "@/lib/types/permission";
import type { Role } from "@/lib/types/role";
import type { Area, UserRead } from "@/lib/types/user";

export type CreateUserPayload = {
  username: string;
  email: string;
  full_name: string;
  password: string;
  is_active: boolean;
  role_id: number;
  cargo_id?: number | null;
  empleado_id?: number | null;
  tipo_documento?: string;
  numero_documento?: string;
  jefe_id?: number | null;
};

export type UpdateUserPayload = {
  email?: string;
  full_name?: string;
  password?: string;
  is_active?: boolean;
  role_id?: number | null;
  cargo_id?: number | null;
  empleado_id?: number | null;
  tipo_documento?: string;
  numero_documento?: string;
  jefe_id?: number | null;
};

export function listRoles(authHeader: string) {
  return apiFetch<Page<Role>>("/api/roles/all", undefined, authHeader);
}

export function listActiveRoles(authHeader: string) {
  return apiFetch<Page<Role>>("/api/roles/", undefined, authHeader);
}

export function listActiveCargos(authHeader: string) {
  return apiFetch<Page<Cargo>>("/api/cargos/", undefined, authHeader);
}

export function listActiveAreas(authHeader: string) {
  return apiFetch<Page<Area>>("/api/areas/", undefined, authHeader);
}

export function listUsers(authHeader: string) {
  return apiFetch<Page<UserRead>>("/api/users/all", undefined, authHeader);
}

export function listActiveUsers(authHeader: string) {
  return apiFetch<Page<UserRead>>("/api/users/", undefined, authHeader);
}

export function createRole(
  authHeader: string,
  payload: { name: string; description: string | null }
) {
  return apiFetch<Role>(
    "/api/roles/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateRole(
  authHeader: string,
  roleId: number,
  payload: {
    name?: string;
    description?: string | null;
    state?: boolean;
    permission_ids?: number[];
  }
) {
  return apiFetch<Role>(
    `/api/roles/${roleId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function deactivateRole(authHeader: string, roleId: number) {
  return apiFetch<void>(
    `/api/roles/${roleId}`,
    {
      method: "DELETE"
    },
    authHeader
  );
}

export function createUser(
  authHeader: string,
  payload: CreateUserPayload
) {
  return apiFetch<UserRead>(
    "/api/users/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function updateUser(
  authHeader: string,
  userId: number,
  payload: UpdateUserPayload
) {
  return apiFetch<UserRead>(
    `/api/users/${userId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}

export function listPermissions(authHeader: string) {
  return apiFetch<Page<Permission>>("/api/permissions/all", undefined, authHeader).then(
    (response) => ({
      ...response,
      items: response.items
        .map(normalizePermission)
        .filter((permission) => isRealPermissionName(permission.name))
    })
  );
}

export function createPermission(
  authHeader: string,
  payload: { name: string; description: string | null }
) {
  return apiFetch<Permission>(
    "/api/permissions/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  ).then(normalizePermission);
}

export function updatePermission(
  authHeader: string,
  permissionId: number,
  payload: {
    name?: string;
    description?: string | null;
    state?: boolean;
  }
) {
  return apiFetch<Permission>(
    `/api/permissions/${permissionId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload)
    },
    authHeader
  ).then(normalizePermission);
}
