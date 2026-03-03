"use client";

import { useEffect, useMemo, useState } from "react";

import {
  clearStoredAuthHeader,
  getStoredAuthHeader,
  setStoredAuthHeader
} from "@/lib/client/auth-storage";
import { getMe, login as loginService } from "@/lib/services/auth";
import type { LoginRequest } from "@/lib/types/auth";
import type { UserSession } from "@/lib/types/user";

export function useAuthSession() {
  const [authHeader, setAuthHeader] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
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

  useEffect(() => {
    if (!notice) return;

    const timeoutId = window.setTimeout(() => {
      setNotice(null);
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  async function login(payload: LoginRequest) {
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const { authHeader: nextHeader } = await loginService(payload);
      const me = await getMe(nextHeader);
      setStoredAuthHeader(nextHeader);
      setAuthHeader(nextHeader);
      setCurrentUser(me);
      setNotice("Sesion iniciada correctamente.");
      return me;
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
  const currentUserRole = currentUser?.role;
  const isRoot = useMemo(
    () => currentUserRole?.name === "ROOT",
    [currentUserRole]
  );
  const canViewAdmin = useMemo(
    () => currentUserRole?.name === "ROOT" || currentUserRole?.name === "RRHH_ADMIN",
    [currentUserRole]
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
