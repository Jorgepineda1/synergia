"use client";

import { useCallback, useState } from "react";

import {
  type CreateUserPayload,
  type UpdateUserPayload,
  createRole as createRoleService,
  createUser as createUserService,
  listActiveCargos,
  listActiveRoles,
  listActiveUsers,
  listRoles,
  listUsers,
  updateUser as updateUserService
} from "@/lib/services/admin";
import {
  appendSortedById,
  replaceSortedById
} from "@/lib/collections/entity";
import {
  deleteEmployee as deleteEmployeeService,
  listEmployees,
  updateEmployee as updateEmployeeService
} from "@/lib/services/hr";
import type { Cargo } from "@/lib/types/cargo";
import type { Employee, EmployeeUpdatePayload } from "@/lib/types/employee";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";

export function useAdminData() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [users, setUsers] = useState<UserRead[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (
    authHeader: string,
    canViewAdmin: boolean,
    isRoot: boolean
  ) => {
    if (!canViewAdmin) {
      setRoles([]);
      setCargos([]);
      setUsers([]);
      setEmployees([]);
      return;
    }

    setLoading(true);

    try {
      const [rolesData, cargosData, usersData, employeesData] = await Promise.all([
        isRoot ? listRoles(authHeader) : listActiveRoles(authHeader),
        listActiveCargos(authHeader),
        isRoot ? listUsers(authHeader) : listActiveUsers(authHeader),
        listEmployees(authHeader, isRoot).catch(() => ({
          items: [],
          total: 0,
          page: 1,
          size: 0,
          pages: 0
        }))
      ]);

      setRoles(rolesData.items);
      setCargos(cargosData.items);
      setUsers(usersData.items);
      setEmployees(employeesData.items);
    } finally {
      setLoading(false);
    }
  }, []);

  const createRole = useCallback(async (
    authHeader: string,
    payload: { name: string; description: string | null }
  ) => {
    const created = await createRoleService(authHeader, payload);
    setRoles((previous) => appendSortedById(previous, created));
    return created;
  }, []);

  const createUser = useCallback(async (
    authHeader: string,
    payload: CreateUserPayload
  ) => {
    const created = await createUserService(authHeader, payload);
    setUsers((previous) => appendSortedById(previous, created));
    return created;
  }, []);

  const updateUser = useCallback(async (
    authHeader: string,
    userId: number,
    payload: UpdateUserPayload
  ) => {
    const updated = await updateUserService(authHeader, userId, payload);
    setUsers((previous) => replaceSortedById(previous, updated));
    return updated;
  }, []);

  const updateEmployee = useCallback(async (
    authHeader: string,
    employeeId: number,
    payload: EmployeeUpdatePayload
  ) => {
    const updated = await updateEmployeeService(authHeader, employeeId, payload);
    setEmployees((previous) => replaceSortedById(previous, updated));
    return updated;
  }, []);

  const deactivateEmployee = useCallback(async (
    authHeader: string,
    employeeId: number
  ) => {
    await deleteEmployeeService(authHeader, employeeId);
    setEmployees((previous) =>
      previous.map((employee) =>
        employee.id === employeeId ? { ...employee, state: false } : employee
      )
    );
  }, []);

  const clear = useCallback(() => {
    setRoles([]);
    setCargos([]);
    setUsers([]);
    setEmployees([]);
  }, []);

  return {
    loading,
    roles,
    cargos,
    users,
    employees,
    load,
    createRole,
    createUser,
    updateUser,
    updateEmployee,
    deactivateEmployee,
    clear
  };
}
