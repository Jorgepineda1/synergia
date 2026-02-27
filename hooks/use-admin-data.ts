"use client";

import { useCallback, useState } from "react";

import {
  createRole as createRoleService,
  createUser as createUserService,
  listRoles,
  listUsers
} from "@/lib/services/admin";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function useAdminData() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<UserRead[]>([]);

  const load = useCallback(async (authHeader: string, canViewAdmin: boolean) => {
    if (!canViewAdmin) {
      setRoles([]);
      setUsers([]);
      return;
    }

    const [rolesData, usersData] = await Promise.all([
      listRoles(authHeader),
      listUsers(authHeader)
    ]);

    setRoles(rolesData);
    setUsers(usersData);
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
      full_name: string | null;
      password: string;
      is_active: boolean;
      role_ids: number[];
    }
  ) => {
    const created = await createUserService(authHeader, payload);
    setUsers((prev) => [...prev, created].sort((a, b) => a.id - b.id));
    return created;
  }, []);

  const clear = useCallback(() => {
    setRoles([]);
    setUsers([]);
  }, []);

  return {
    roles,
    users,
    load,
    createRole,
    createUser,
    clear
  };
}
