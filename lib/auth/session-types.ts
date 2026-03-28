import type { AuthSessionAccess } from "@/lib/auth/session-access";
import type { LoginRequest } from "@/lib/types/auth";
import type { Permission } from "@/lib/types/permission";
import type { UserSession } from "@/lib/types/user";

export type AuthSessionSnapshot = {
  authHeader: string | null;
  currentUser: UserSession | null;
  permissions: Permission[];
};

export type AuthSessionStatus = {
  booting: boolean;
  loading: boolean;
  error: string | null;
  notice: string | null;
};

export type AuthSessionActions = {
  login: (
    payload: LoginRequest
  ) => Promise<AuthSessionSnapshot & AuthSessionAccess>;
  refreshSession: () => Promise<UserSession | null>;
  replaceAuthHeader: (nextHeader: string) => void;
  logout: () => void;
  setError: (value: string | null) => void;
  setNotice: (value: string | null) => void;
};

export type AuthSessionContextValue = AuthSessionSnapshot &
  AuthSessionStatus &
  AuthSessionAccess &
  AuthSessionActions;
