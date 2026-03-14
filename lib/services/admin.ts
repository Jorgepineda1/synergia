import { apiFetch } from "@/lib/http";
import type { Cargo } from "@/lib/types/cargo";
import type { Page } from "@/lib/types/pagination";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function listRoles(authHeader: string) {
  return apiFetch<Page<Role>>("/api/roles/all", undefined, authHeader);
}

export function listActiveRoles(authHeader: string) {
  return apiFetch<Page<Role>>("/api/roles/", undefined, authHeader);
}

export function listActiveCargos(authHeader: string) {
  return apiFetch<Page<Cargo>>("/api/cargos/", undefined, authHeader);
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

export function createUser(
  authHeader: string,
  payload: {
    username: string;
    email: string;
    full_name: string;
    password: string;
    is_active: boolean;
    role_id: number;
    cargo_id: number;
  }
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
  payload: {
    email?: string;
    full_name?: string;
    is_active?: boolean;
    role_id?: number | null;
    cargo_id?: number | null;
  }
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
