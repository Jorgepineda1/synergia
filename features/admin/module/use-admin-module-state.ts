"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent
} from "react";

import { useAdminData } from "@/hooks/use-admin-data";
import {
  defaultRoleFormState,
  defaultUserFormState
} from "@/features/admin/module/constants";
import { buildDefaultPermissions } from "@/features/admin/module/permissions";
import type {
  AdminModuleContextValue,
  AdminPermission
} from "@/features/admin/module/types";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function useAdminModuleState(): AdminModuleContextValue {
  const router = useRouter();
  const session = useAuthSessionContext();
  const { roles, cargos, users, load: loadData, clear, createRole, createUser } = useAdminData();

  const [roleForm, setRoleForm] = useState(defaultRoleFormState);
  const [userForm, setUserForm] = useState(defaultUserFormState);
  const [roleStateOverrides, setRoleStateOverrides] = useState<Record<number, boolean>>(
    {}
  );
  const [rolePermissions, setRolePermissions] = useState<
    Record<number, AdminPermission[]>
  >({});
  const [gerencias, setGerencias] = useState<Gerencia[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [cargosState, setCargosState] = useState<Cargo[]>([]);
  const [dataReady, setDataReady] = useState(false);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (session.booting) return;

    if (!session.authHeader || !session.currentUser) {
      clear();
      router.replace("/login");
      return;
    }

    if (hasLoadedRef.current || !session.canViewAdmin) {
      setDataReady(true);
      return;
    }

    hasLoadedRef.current = true;
    void loadData(session.authHeader, session.canViewAdmin, session.isRoot)
      .catch((err: unknown) => {
        const message =
          err instanceof Error ? err.message : "No se pudo cargar informacion";
        session.setError(message);
      })
      .finally(() => {
        setDataReady(true);
      });
  }, [
    clear,
    load,
    router,
    session,
    session.authHeader,
    session.booting,
    session.canViewAdmin,
    session.currentUser,
    session.isRoot
  ]);

  useEffect(() => {
    if (!roles.length) return;

    setRolePermissions((previous) => {
      const next = { ...previous };
      let changed = false;

      for (const role of roles) {
        if (!next[role.id]) {
          next[role.id] = buildDefaultPermissions(role);
          changed = true;
        }
      }

      return changed ? next : previous;
    });
  }, [roles]);

  useEffect(() => {
    if (!cargos.length) return;

    setGerencias((previous) => {
      if (previous.length) return previous;

      return cargos
        .map((cargo) => cargo.area.gerencia)
        .filter(
          (gerencia, index, collection) =>
            collection.findIndex((item) => item.id === gerencia.id) === index
        );
    });

    setAreas((previous) => {
      if (previous.length) return previous;

      return cargos
        .map((cargo) => cargo.area)
        .filter(
          (area, index, collection) =>
            collection.findIndex((item) => item.id === area.id) === index
        );
    });

    setCargosState((previous) => (previous.length ? previous : cargos));
  }, [cargos]);

  const effectiveRoles = useMemo(
    () =>
      roles.map((role) =>
        typeof roleStateOverrides[role.id] === "boolean"
          ? { ...role, state: roleStateOverrides[role.id] }
          : role
      ),
    [roleStateOverrides, roles]
  );

  async function handleCreateRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.isRoot) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await createRole(session.authHeader, {
        name: roleForm.name,
        description: roleForm.description || null
      });
      setRoleForm(defaultRoleFormState);
      setRolePermissions((previous) => ({
        ...previous,
        [created.id]: buildDefaultPermissions(created)
      }));
      session.setNotice(`Rol ${created.name} creado.`);
    } catch (err) {
      session.setError(err instanceof Error ? err.message : "No se pudo crear el rol");
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.isRoot || !userForm.roleId) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await createUser(session.authHeader, {
        username: userForm.username,
        email: userForm.email,
        full_name: userForm.fullName,
        password: userForm.password,
        is_active: userForm.isActive,
        role_id: Number(userForm.roleId),
        cargo_id: Number(userForm.cargoId)
      });

      setUserForm(defaultUserFormState);
      session.setNotice(`Usuario ${created.username} creado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario"
      );
    }
  }

  function selectRole(roleId: number) {
    setUserForm((previous) => ({ ...previous, roleId }));
  }

  function selectUserFormGerencia(gerenciaName: string) {
    setUserForm((previous) => ({
      ...previous,
      gerenciaName,
      cargoId: ""
    }));
  }

  function addPermissionToRole(
    roleId: number,
    payload: { name: string; description: string }
  ) {
    if (!session.isRoot) return;

    setRolePermissions((previous) => ({
      ...previous,
      [roleId]: [
        ...(previous[roleId] ?? []),
        {
          id: `${roleId}-${Date.now()}`,
          name: payload.name,
          description: payload.description,
          state: true
        }
      ]
    }));
    session.setNotice(`Permiso ${payload.name} agregado al rol.`);
  }

  function deactivateRole(roleId: number) {
    if (!session.isRoot) return;

    setRoleStateOverrides((previous) => ({ ...previous, [roleId]: false }));
    session.setNotice("Rol desactivado localmente en la vista.");
  }

  function deactivatePermission(roleId: number, permissionId: string) {
    if (!session.isRoot) return;

    setRolePermissions((previous) => ({
      ...previous,
      [roleId]: (previous[roleId] ?? []).map((permission) =>
        permission.id === permissionId ? { ...permission, state: false } : permission
      )
    }));
    session.setNotice("Permiso desactivado localmente en la vista.");
  }

  function getRoleById(roleId: number) {
    return effectiveRoles.find((role) => role.id === roleId) ?? null;
  }

  function getPermissionsByRoleId(roleId: number) {
    return rolePermissions[roleId] ?? [];
  }

  function createGerencia(payload: { name: string; description: string }) {
    if (!session.isRoot) return;

    const nextId = Math.max(0, ...gerencias.map((gerencia) => gerencia.id)) + 1;
    setGerencias((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true
      }
    ]);
    session.setNotice(`Gerencia ${payload.name} agregada localmente.`);
  }

  function deactivateGerencia(gerenciaId: number) {
    if (!session.isRoot) return;

    setGerencias((previous) =>
      previous.map((gerencia) =>
        gerencia.id === gerenciaId ? { ...gerencia, state: false } : gerencia
      )
    );
    session.setNotice("Gerencia desactivada localmente en la vista.");
  }

  function createArea(payload: { name: string; gerenciaId: number }) {
    if (!session.isRoot) return;

    const gerencia = gerencias.find((item) => item.id === payload.gerenciaId);
    if (!gerencia) return;

    const nextId = Math.max(0, ...areas.map((area) => area.id)) + 1;
    setAreas((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        state: true,
        id_responsable: null,
        gerencia
      }
    ]);
    session.setNotice(`Area ${payload.name} agregada localmente.`);
  }

  function deactivateArea(areaId: number) {
    if (!session.isRoot) return;

    setAreas((previous) =>
      previous.map((area) => (area.id === areaId ? { ...area, state: false } : area))
    );
    session.setNotice("Area desactivada localmente en la vista.");
  }

  function createCargo(payload: {
    name: string;
    description: string;
    areaId: number;
  }) {
    if (!session.isRoot) return;

    const area = areas.find((item) => item.id === payload.areaId);
    if (!area) return;

    const nextId = Math.max(0, ...cargosState.map((cargo) => cargo.id)) + 1;
    setCargosState((previous) => [
      ...previous,
      {
        id: nextId,
        name: payload.name,
        description: payload.description || null,
        state: true,
        area
      }
    ]);
    session.setNotice(`Cargo ${payload.name} agregado localmente.`);
  }

  function deactivateCargo(cargoId: number) {
    if (!session.isRoot) return;

    setCargosState((previous) =>
      previous.map((cargo) => (cargo.id === cargoId ? { ...cargo, state: false } : cargo))
    );
    session.setNotice("Cargo desactivado localmente en la vista.");
  }

  const availableUserFormCargos = useMemo(
    () =>
      cargosState.filter(
        (cargo) =>
          cargo.state &&
          (!userForm.gerenciaName || cargo.area.gerencia.name === userForm.gerenciaName)
      ),
    [cargosState, userForm.gerenciaName]
  );

  async function load() {
    if (!session.authHeader || !session.canViewAdmin) return;
    await loadData(session.authHeader, session.canViewAdmin, session.isRoot);
  }

  return {
    areas,
    load,
    cargos: cargosState,
    canManage: session.isRoot,
    createArea,
    createCargo,
    createGerencia,
    dataReady,
    deactivateArea,
    deactivateCargo,
    deactivateGerencia,
    getPermissionsByRoleId,
    getRoleById,
    handleCreateRole,
    handleCreateUser,
    isRoot: session.isRoot,
    loading: session.loading,
    roleForm,
    gerencias,
    roles: effectiveRoles,
    selectRole,
    selectUserFormGerencia,
    session,
    setRoleForm,
    setUserForm,
    addPermissionToRole,
    deactivatePermission,
    deactivateRole,
    availableUserFormCargos,
    userForm,
    users
  };
}
