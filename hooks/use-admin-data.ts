"use client";

import { useCallback, useState } from "react";

import {
  createRole as createRoleService,
  createUser as createUserService,
  listActiveCargos,
  listActiveRoles,
  listActiveUsers,
  listRoles,
  listUsers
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
    clear
  };
}
