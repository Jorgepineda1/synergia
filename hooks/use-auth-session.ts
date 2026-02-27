"use client";

import { useEffect, useMemo, useState } from "react";

import {
  clearStoredAuthHeader,
  getStoredAuthHeader,
  setStoredAuthHeader
} from "@/lib/client/auth-storage";
import { getMe, login as loginService } from "@/lib/services/auth";
import type { LoginRequest } from "@/lib/types/auth";
import type { UserPublic } from "@/lib/types/user";

export function useAuthSession() {
  const [authHeader, setAuthHeader] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserPublic | null>(null);
  const [booting, setBooting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const storedHeader = getStoredAuthHeader();
      if (!storedHeader) {
        setBooting(false);
        return;
      }

      try {
        const me = await getMe(storedHeader);
        setAuthHeader(storedHeader);
        setCurrentUser(me);
      } catch {
        clearStoredAuthHeader();
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  async function login(payload: LoginRequest) {
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const { response, authHeader: nextHeader } = await loginService(payload);
      setStoredAuthHeader(nextHeader);
      setAuthHeader(nextHeader);
      setCurrentUser(response.user);
      setNotice("Sesion iniciada correctamente.");
      return response.user;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo iniciar sesion";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function refreshSession() {
    if (!authHeader) return null;
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const me = await getMe(authHeader);
      setCurrentUser(me);
      setNotice("Datos actualizados.");
      return me;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo actualizar";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearStoredAuthHeader();
    setAuthHeader(null);
    setCurrentUser(null);
    setError(null);
    setNotice("Sesion cerrada.");
  }

  const isAuthenticated = Boolean(authHeader && currentUser);
  const isRoot = useMemo(
    () => Boolean(currentUser?.roles.includes("ROOT")),
    [currentUser]
  );
  const canViewAdmin = useMemo(
    () =>
      Boolean(
        currentUser &&
          (currentUser.roles.includes("ROOT") ||
            currentUser.roles.includes("RRHH_ADMIN"))
      ),
    [currentUser]
  );

  return {
    authHeader,
    currentUser,
    booting,
    loading,
    error,
    notice,
    isAuthenticated,
    isRoot,
    canViewAdmin,
    setError,
    setNotice,
    login,
    refreshSession,
    logout
  };
}
