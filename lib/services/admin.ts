import { apiFetch } from "@/lib/http";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function listRoles(authHeader: string) {
  return apiFetch<Role[]>("/api/v1/roles/", undefined, authHeader);
}

export function listUsers(authHeader: string) {
  return apiFetch<UserRead[]>("/api/v1/users/", undefined, authHeader);
}

export function createRole(
  authHeader: string,
  payload: { name: string; description: string | null }
) {
  return apiFetch<Role>(
    "/api/v1/roles/",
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
    full_name: string | null;
    password: string;
    is_active: boolean;
    role_ids: number[];
  }
) {
  return apiFetch<UserRead>(
    "/api/v1/users/",
    {
      method: "POST",
      body: JSON.stringify(payload)
    },
    authHeader
  );
}
