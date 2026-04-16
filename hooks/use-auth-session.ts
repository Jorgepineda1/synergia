"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { deriveSessionAccess } from "@/lib/auth/session-access";
import type {
  AuthSessionContextValue,
  AuthSessionSnapshot,
  AuthSessionStatus
} from "@/lib/auth/session-types";
import {
  clearStoredAuthHeader,
  getStoredAuthHeader,
  setStoredAuthHeader
} from "@/lib/client/auth-storage";
import { getSessionSnapshot, login as loginService } from "@/lib/services/auth";
import type { LoginRequest } from "@/lib/types/auth";

const EMPTY_SNAPSHOT: AuthSessionSnapshot = {
  authHeader: null,
  currentUser: null,
  permissions: []
};

const INITIAL_STATUS: AuthSessionStatus = {
  booting: true,
  loading: false,
  error: null,
  notice: null
};

export function useAuthSession(): AuthSessionContextValue {
  const [snapshot, setSnapshot] = useState<AuthSessionSnapshot>(EMPTY_SNAPSHOT);
  const [status, setStatus] = useState<AuthSessionStatus>(INITIAL_STATUS);

  const setError = useCallback((value: string | null) => {
    setStatus((previous) => ({ ...previous, error: value }));
  }, []);

  const setNotice = useCallback((value: string | null) => {
    setStatus((previous) => ({ ...previous, notice: value }));
  }, []);

  const syncSessionSnapshot = useCallback(async (authHeader: string) => {
    const { me, permissions } = await getSessionSnapshot(authHeader);
    const nextSnapshot = {
      authHeader,
      currentUser: me,
      permissions
    };

    setSnapshot(nextSnapshot);

    return {
      ...nextSnapshot,
      ...deriveSessionAccess(nextSnapshot)
    };
  }, []);

  const clearSession = useCallback((notice: string | null = null) => {
    clearStoredAuthHeader();
    setSnapshot(EMPTY_SNAPSHOT);
    setStatus((previous) => ({
      ...previous,
      booting: false,
      error: null,
      notice
    }));
  }, []);

  useEffect(() => {
    void (async () => {
      const storedHeader = getStoredAuthHeader();
      if (!storedHeader) {
        setStatus((previous) => ({ ...previous, booting: false }));
        return;
      }

      try {
        await syncSessionSnapshot(storedHeader);
      } catch {
        clearSession();
      } finally {
        setStatus((previous) => ({ ...previous, booting: false }));
      }
    })();
  }, [clearSession, syncSessionSnapshot]);

  useEffect(() => {
    if (!status.notice) return;

    const timeoutId = window.setTimeout(() => {
      setNotice(null);
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [setNotice, status.notice]);

  const login = useCallback(async (payload: LoginRequest) => {
    setStatus((previous) => ({
      ...previous,
      loading: true,
      error: null,
      notice: null
    }));

    try {
      const { authHeader: nextHeader } = await loginService(payload);
      setStoredAuthHeader(nextHeader);
      const nextSession = await syncSessionSnapshot(nextHeader);
      setNotice("Sesion iniciada correctamente.");
      return nextSession;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo iniciar sesion";
      setError(message);
      throw err;
    } finally {
      setStatus((previous) => ({ ...previous, loading: false }));
    }
  }, [setError, setNotice, syncSessionSnapshot]);

  const refreshSession = useCallback(async () => {
    if (!snapshot.authHeader) return null;

    setStatus((previous) => ({
      ...previous,
      loading: true,
      error: null,
      notice: null
    }));

    try {
      const nextSession = await syncSessionSnapshot(snapshot.authHeader);
      setNotice("Datos actualizados.");
      return nextSession.currentUser;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo actualizar";
      setError(message);
      throw err;
    } finally {
      setStatus((previous) => ({ ...previous, loading: false }));
    }
  }, [setError, setNotice, snapshot.authHeader, syncSessionSnapshot]);

  const replaceAuthHeader = useCallback((nextHeader: string) => {
    setStoredAuthHeader(nextHeader);
    setSnapshot((previous) => ({ ...previous, authHeader: nextHeader }));
  }, []);

  const logout = useCallback(() => {
    clearSession("Sesion cerrada.");
  }, [clearSession]);

  const access = useMemo(
    () =>
      deriveSessionAccess({
        authHeader: snapshot.authHeader,
        currentUser: snapshot.currentUser,
        permissions: snapshot.permissions
      }),
    [snapshot.authHeader, snapshot.currentUser, snapshot.permissions]
  );

  // Debug log
  useEffect(() => {
    if (snapshot.currentUser) {
      console.log("[AUTH SESSION] User:", {
        username: snapshot.currentUser.username,
        role: snapshot.currentUser.role?.name,
        permissions: snapshot.permissions.map(p => p.name),
        canViewAreaOperator: access.canViewAreaOperator,
        canViewHr: access.canViewHr,
        canViewAdmin: access.canViewAdmin
      });
    }
  }, [snapshot.currentUser, snapshot.permissions, access]);

  return useMemo(
    () => ({
      ...snapshot,
      ...status,
      ...access,
      login,
      refreshSession,
      replaceAuthHeader,
      logout,
      setError,
      setNotice
    }),
    [
      access,
      login,
      logout,
      refreshSession,
      replaceAuthHeader,
      setError,
      setNotice,
      snapshot,
      status
    ]
  );
}
