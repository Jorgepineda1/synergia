"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent
} from "react";

import { useAdminData } from "@/hooks/use-admin-data";
import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { Area, Gerencia, UserRead } from "@/lib/types/user";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export type AdminPermission = {
  id: string;
  name: string;
  description: string;
  state: boolean;
};

type AdminModuleContextValue = {
  areas: Area[];
  cargos: Cargo[];
  canManage: boolean;
  createArea: (payload: { name: string; gerenciaId: number }) => void;
  createCargo: (payload: {
    name: string;
    description: string;
    areaId: number;
  }) => void;
  createGerencia: (payload: { name: string; description: string }) => void;
  dataReady: boolean;
  deactivateArea: (areaId: number) => void;
  deactivateCargo: (cargoId: number) => void;
  deactivateGerencia: (gerenciaId: number) => void;
  getPermissionsByRoleId: (roleId: number) => AdminPermission[];
  getRoleById: (roleId: number) => Role | null;
  handleCreateRole: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleCreateUser: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  isRoot: boolean;
  loading: boolean;
  roleForm: { name: string; description: string };
  roles: Role[];
  gerencias: Gerencia[];
  selectRole: (roleId: number) => void;
  selectUserFormGerencia: (gerenciaName: string) => void;
  session: ReturnType<typeof useAuthSessionContext>;
  setRoleForm: React.Dispatch<
    React.SetStateAction<{ name: string; description: string }>
  >;
  setUserForm: React.Dispatch<
    React.SetStateAction<{
      username: string;
      email: string;
      fullName: string;
      password: string;
      isActive: boolean;
      gerenciaName: string;
      roleId: number | null;
      cargoId: string;
    }>
  >;
  addPermissionToRole: (
    roleId: number,
    payload: { name: string; description: string }
  ) => void;
  deactivatePermission: (roleId: number, permissionId: string) => void;
  deactivateRole: (roleId: number) => void;
  availableUserFormCargos: Cargo[];
  userForm: {
    username: string;
    email: string;
    fullName: string;
    password: string;
    isActive: boolean;
    gerenciaName: string;
    roleId: number | null;
    cargoId: string;
  };
  users: UserRead[];
};

const AdminModuleContext = createContext<AdminModuleContextValue | null>(null);

function buildDefaultPermissions(role: Role): AdminPermission[] {
  const key = role.name.toLowerCase();
  const basePermissions = [
    {
      name: "dashboard.admin.view",
      description: "Permite acceder a la vista inicial del módulo administrativo."
    },
    {
      name: "users.read",
      description: "Permite consultar el listado de usuarios."
    }
  ];

  if (key.includes("root")) {
    basePermissions.push(
      {
        name: "roles.manage",
        description: "Permite crear roles y administrar su estado."
      },
      {
        name: "permissions.manage",
        description: "Permite crear y desactivar permisos por rol."
      }
    );
  } else if (key.includes("admin")) {
    basePermissions.push({
      name: "roles.read",
      description: "Permite revisar el catálogo de roles y sus permisos."
    });
  }

  return basePermissions.map((permission, index) => ({
    id: `${role.id}-base-${index + 1}`,
    ...permission,
    state: true
  }));
}

export function AdminModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const session = useAuthSessionContext();
  const { roles, cargos, users, load, clear, createRole, createUser } = useAdminData();

  const [roleForm, setRoleForm] = useState({ name: "", description: "" });
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    fullName: "",
    password: "",
    isActive: true,
    gerenciaName: "",
    roleId: null as number | null,
    cargoId: ""
  });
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
    void load(session.authHeader, session.canViewAdmin, session.isRoot)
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
          (gerencia, index, array) =>
            array.findIndex((item) => item.id === gerencia.id) === index
        );
    });

    setAreas((previous) => {
      if (previous.length) return previous;

      return cargos
        .map((cargo) => cargo.area)
        .filter(
          (area, index, array) => array.findIndex((item) => item.id === area.id) === index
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
      setRoleForm({ name: "", description: "" });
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

      setUserForm({
        username: "",
        email: "",
        fullName: "",
        password: "",
        isActive: true,
        gerenciaName: "",
        roleId: null,
        cargoId: ""
      });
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
        permission.id === permissionId
          ? { ...permission, state: false }
          : permission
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
    session.setNotice(`Área ${payload.name} agregada localmente.`);
  }

  function deactivateArea(areaId: number) {
    if (!session.isRoot) return;

    setAreas((previous) =>
      previous.map((area) => (area.id === areaId ? { ...area, state: false } : area))
    );
    session.setNotice("Área desactivada localmente en la vista.");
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
      previous.map((cargo) =>
        cargo.id === cargoId ? { ...cargo, state: false } : cargo
      )
    );
    session.setNotice("Cargo desactivado localmente en la vista.");
  }

  const availableUserFormCargos = useMemo(
    () =>
      cargosState.filter(
        (cargo) =>
          cargo.state &&
          (!userForm.gerenciaName ||
            cargo.area.gerencia.name === userForm.gerenciaName)
      ),
    [cargosState, userForm.gerenciaName]
  );

  const value = {
    areas,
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
  } satisfies AdminModuleContextValue;

  return (
    <AdminModuleContext.Provider value={value}>
      {children}
    </AdminModuleContext.Provider>
  );
}

export function useAdminModuleContext() {
  const context = useContext(AdminModuleContext);

  if (!context) {
    throw new Error("useAdminModuleContext must be used within AdminModuleProvider");
  }

  return context;
}
