"use client";

import { useCallback, useState } from "react";

import {
  createRole as createRoleService,
  createUser as createUserService,
  listActiveCargos,
  listActiveRoles,
  listActiveUsers,
  listRoles,
  listUsers,
  updateUser as updateUserService
} from "@/lib/services/admin";
import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function useAdminData() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [users, setUsers] = useState<UserRead[]>([]);

  const load = useCallback(async (
    authHeader: string,
    canViewAdmin: boolean,
    isRoot: boolean
  ) => {
    if (!canViewAdmin) {
      setRoles([]);
      setCargos([]);
      setUsers([]);
      return;
    }

    const [rolesData, cargosData, usersData] = await Promise.all([
      isRoot ? listRoles(authHeader) : listActiveRoles(authHeader),
      listActiveCargos(authHeader),
      isRoot ? listUsers(authHeader) : listActiveUsers(authHeader)
    ]);

    setRoles(rolesData.items);
    setCargos(cargosData.items);
    setUsers(usersData.items);
  }, []);

  const createRole = useCallback(async (
    authHeader: string,
    payload: { name: string; description: string | null }
  ) => {
    const created = await createRoleService(authHeader, payload);
    setRoles((prev) => [...prev, created].sort((a, b) => a.id - b.id));
    return created;
  }, []);

  const createUser = useCallback(async (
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
  ) => {
    const created = await createUserService(authHeader, payload);
    setUsers((prev) => [...prev, created].sort((a, b) => a.id - b.id));
    return created;
  }, []);

  const updateUser = useCallback(async (
    authHeader: string,
    userId: number,
    payload: {
      email?: string;
      full_name?: string;
    }
  ) => {
    const updated = await updateUserService(authHeader, userId, payload);
    setUsers((prev) =>
      prev
        .map((user) => (user.id === userId ? updated : user))
        .sort((a, b) => a.id - b.id)
    );
    return updated;
  }, []);

  const clear = useCallback(() => {
    setRoles([]);
    setCargos([]);
    setUsers([]);
  }, []);

  return {
    roles,
    cargos,
    users,
    load,
    createRole,
    createUser,
    updateUser,
    clear
  };
}
