import { apiFetch, buildBasicHeader } from "@/lib/http";
import { listCurrentPermissions } from "@/lib/services/permissions";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationResponse,
  VerifyEmailResponse
} from "@/lib/types/auth";
import {
  normalizeUserPublic,
  type UserPublic,
  type UserSession
} from "@/lib/types/user";

export async function login(payload: LoginRequest) {
  const response = await apiFetch<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  return {
    response: {
      ...response,
      user: normalizeUserPublic(response.user)
    },
    authHeader: buildBasicHeader(payload.username, payload.password)
  };
}

export async function getMe(authHeader: string) {
  return apiFetch<UserSession>("/api/users/me", undefined, authHeader);
}

export async function getSessionSnapshot(authHeader: string) {
  const [me, permissions] = await Promise.all([
    getMe(authHeader),
    listCurrentPermissions(authHeader)
  ]);

  return {
    me,
    permissions: permissions.items
  };
}

export async function register(payload: RegisterRequest) {
  const response = await apiFetch<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      username: payload.username,
      email: payload.email,
      full_name: payload.full_name,
      password: payload.password
    })
  });

  return {
    ...response,
    user: normalizeUserPublic(response.user)
  };
}

export async function verifyEmail(token: string) {
  const response = await apiFetch<VerifyEmailResponse>(
    `/api/auth/verify-email?token=${encodeURIComponent(token)}`
  );
  return {
    ...response,
    user: normalizeUserPublic(response.user)
  };
}

export async function resendVerification(email: string) {
  return apiFetch<ResendVerificationResponse>("/api/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export async function getPublicMe(authHeader: string) {
  const response = await apiFetch<UserPublic>("/api/auth/me", undefined, authHeader);
  return normalizeUserPublic(response);
}
