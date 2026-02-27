import { apiFetch, buildBasicHeader } from "@/lib/http";
import type { LoginRequest, LoginResponse } from "@/lib/types/auth";
import type { UserPublic } from "@/lib/types/user";

export async function login(payload: LoginRequest) {
  const response = await apiFetch<LoginResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  return {
    response,
    authHeader: buildBasicHeader(payload.username, payload.password)
  };
}

export function getMe(authHeader: string) {
  return apiFetch<UserPublic>("/api/v1/auth/me", undefined, authHeader);
}
