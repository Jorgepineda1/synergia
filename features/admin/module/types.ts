import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { Area, Gerencia, UserRead } from "@/lib/types/user";
import type { useAuthSessionContext } from "@/providers/auth-session-provider";

export type RoleFormState = {
  name: string;
  description: string;
};

export type UserFormState = {
  username: string;
  email: string;
  fullName: string;
  password: string;
  isActive: boolean;
  gerenciaName: string;
  roleId: number | null;
  cargoId: string;
};

export type AdminPermission = {
  id: string;
  name: string;
  description: string;
  state: boolean;
};

export type AdminModuleSession = ReturnType<typeof useAuthSessionContext>;

export type AdminModuleContextValue = {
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
  load: () => Promise<void>;
  loading: boolean;
  roleForm: RoleFormState;
  roles: Role[];
  gerencias: Gerencia[];
  selectRole: (roleId: number) => void;
  selectUserFormGerencia: (gerenciaName: string) => void;
  session: AdminModuleSession;
  setRoleForm: Dispatch<SetStateAction<RoleFormState>>;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  addPermissionToRole: (
    roleId: number,
    payload: { name: string; description: string }
  ) => void;
  deactivatePermission: (roleId: number, permissionId: string) => void;
  deactivateRole: (roleId: number) => void;
  availableUserFormCargos: Cargo[];
  userForm: UserFormState;
  users: UserRead[];
};
