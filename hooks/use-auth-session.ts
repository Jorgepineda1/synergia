"use client";

import { useEffect, useMemo, useState } from "react";

import {
  clearStoredAuthHeader,
  getStoredAuthHeader,
  setStoredAuthHeader
} from "@/lib/client/auth-storage";
import { getSessionSnapshot, login as loginService } from "@/lib/services/auth";
import type { LoginRequest } from "@/lib/types/auth";
import type { Permission } from "@/lib/types/permission";
import type { UserSession } from "@/lib/types/user";

export function useAuthSession() {
  const [authHeader, setAuthHeader] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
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
        const { me, permissions: nextPermissions } =
          await getSessionSnapshot(storedHeader);
        setAuthHeader(storedHeader);
        setCurrentUser(me);
        setPermissions(nextPermissions);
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
      const { me, permissions: nextPermissions } =
        await getSessionSnapshot(nextHeader);
      setStoredAuthHeader(nextHeader);
      setAuthHeader(nextHeader);
      setCurrentUser(me);
      setPermissions(nextPermissions);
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
      const { me, permissions: nextPermissions } =
        await getSessionSnapshot(authHeader);
      setCurrentUser(me);
      setPermissions(nextPermissions);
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

  function replaceAuthHeader(nextHeader: string) {
    setStoredAuthHeader(nextHeader);
    setAuthHeader(nextHeader);
  }

  function logout() {
    clearStoredAuthHeader();
    setAuthHeader(null);
    setCurrentUser(null);
    setPermissions([]);
    setError(null);
    setNotice("Sesion cerrada.");
  }

  const isAuthenticated = Boolean(authHeader && currentUser);
  const currentUserRole = currentUser?.role;
  const permissionNames = useMemo(
    () =>
      new Set(
        permissions
          .filter((permission) => permission.state)
          .map((permission) => permission.name)
      ),
    [permissions]
  );
  const isRoot = useMemo(
    () => currentUserRole?.name === "ROOT",
    [currentUserRole]
  );
  const canReadRoles = useMemo(
    () => permissionNames.has("roles.read") || permissionNames.has("permissions.read"),
    [permissionNames]
  );
  const canManageRoleCatalog = useMemo(
    () =>
      permissionNames.has("roles.create") ||
      permissionNames.has("roles.update") ||
      permissionNames.has("roles.delete"),
    [permissionNames]
  );
  const canManagePermissionCatalog = useMemo(
    () =>
      permissionNames.has("permissions.create") ||
      permissionNames.has("permissions.update") ||
      permissionNames.has("permissions.delete"),
    [permissionNames]
  );
  const canReadUsers = useMemo(
    () => permissionNames.has("users.read"),
    [permissionNames]
  );
  const canManageUsers = useMemo(
    () =>
      permissionNames.has("users.create") ||
      permissionNames.has("users.update") ||
      permissionNames.has("users.delete"),
    [permissionNames]
  );
  const canReadOrganization = useMemo(
    () =>
      permissionNames.has("gerencias.read") ||
      permissionNames.has("areas.read") ||
      permissionNames.has("cargos.read"),
    [permissionNames]
  );
  const canManageRoles = useMemo(
    () => canManageRoleCatalog || canManagePermissionCatalog,
    [canManagePermissionCatalog, canManageRoleCatalog]
  );
  const canManageOrganization = useMemo(
    () =>
      permissionNames.has("gerencias.create") ||
      permissionNames.has("gerencias.update") ||
      permissionNames.has("gerencias.delete") ||
      permissionNames.has("areas.create") ||
      permissionNames.has("areas.update") ||
      permissionNames.has("areas.delete") ||
      permissionNames.has("cargos.create") ||
      permissionNames.has("cargos.update") ||
      permissionNames.has("cargos.delete"),
    [permissionNames]
  );
  const canViewAdmin = useMemo(
    () =>
      isRoot ||
      canReadRoles ||
      canManageRoles ||
      canReadUsers ||
      canManageUsers ||
      canReadOrganization ||
      canManageOrganization,
    [
      canManageOrganization,
      canManageRoles,
      canManageUsers,
      canReadOrganization,
      canReadRoles,
      canReadUsers,
      isRoot
    ]
  );

  return {
    authHeader,
    currentUser,
    permissions,
    booting,
    loading,
    error,
    notice,
    isAuthenticated,
    isRoot,
    canManageUsers,
    canManageRoles,
    canManageOrganization,
    canViewAdmin,
    setError,
    setNotice,
    login,
    refreshSession,
    replaceAuthHeader,
    logout
  };
}
