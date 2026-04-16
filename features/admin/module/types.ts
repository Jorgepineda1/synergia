import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { DocumentType, Employee } from "@/lib/types/employee";
import type { Permission } from "@/lib/types/permission";
import type { Role } from "@/lib/types/role";
import type { Area, Gerencia, UserRead } from "@/lib/types/user";
import type { useAuthSessionContext } from "@/providers/auth-session-provider";

export type RoleFormState = {
  name: string;
  description: string;
};

export type PermissionFormState = {
  name: string;
  description: string;
  selectedPermissionId: number | null;
};

export type PermissionCatalogFormState = {
  name: string;
  description: string;
};

export type UserFormState = {
  username: string;
  email: string;
  fullName: string;
  password: string;
  isActive: boolean;
  employmentMode: "existing" | "new";
  empleadoId: string;
  gerenciaName: string;
  roleId: number | null;
  cargoId: string;
  tipoDocumento: DocumentType;
  numeroDocumento: string;
  jefeId: string;
};

export type AdminPermission = Permission;

export type AdminModuleSession = ReturnType<typeof useAuthSessionContext>;

export type AdminModuleContextValue = {
  areas: Area[];
  cargos: Cargo[];
  employees: Employee[];
  canManage: boolean;
  canCreateRoles: boolean;
  canUpdateRoles: boolean;
  canCreatePermissions: boolean;
  canUpdatePermissions: boolean;
  canCreateUsers: boolean;
  canUpdateUsers: boolean;
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  canCreateGerencias: boolean;
  canUpdateGerencias: boolean;
  canCreateAreas: boolean;
  canUpdateAreas: boolean;
  canCreateCargos: boolean;
  canUpdateCargos: boolean;
  canManageOrganization: boolean;
  canManageRoles: boolean;
  canManageUsers: boolean;
  createPermissionForRole: (
    roleId: number,
    payload: PermissionFormState
  ) => Promise<boolean>;
  createPermissionCatalog: (
    payload: PermissionCatalogFormState
  ) => Promise<boolean>;
  createArea: (payload: { name: string; gerenciaId: number }) => void;
  updateArea: (areaId: number, payload: { name: string; gerenciaId: number }) => void;
  createCargo: (payload: {
    name: string;
    description: string;
    areaId: number;
  }) => void;
  updateCargo: (
    cargoId: number,
    payload: { name: string; description: string; areaId: number }
  ) => void;
  createGerencia: (payload: { name: string; description: string }) => void;
  updateGerencia: (
    gerenciaId: number,
    payload: { name: string; description: string }
  ) => void;
  dataReady: boolean;
  permissions: AdminPermission[];
  toggleAreaState: (areaId: number) => void;
  toggleCargoState: (cargoId: number) => void;
  toggleGerenciaState: (gerenciaId: number) => void;
  togglePermissionState: (permissionId: number) => Promise<void>;
  toggleRoleState: (roleId: number) => Promise<void>;
  getPermissionsByRoleId: (roleId: number) => AdminPermission[];
  getUnassignedPermissionsByRoleId: (roleId: number) => AdminPermission[];
  getRoleById: (roleId: number) => Role | null;
  handleCreateRole: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleCreateUser: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleUpdateUser: (
    userId: number,
    payload: import("@/lib/services/admin").UpdateUserPayload
  ) => Promise<void>;
  handleUpdateEmployee: (
    employeeId: number,
    payload: import("@/lib/types/employee").EmployeeUpdatePayload
  ) => Promise<void>;
  handleDeactivateEmployee: (employee: Employee) => Promise<void>;
  isRoot: boolean;
  loading: boolean;
  dataLoading: boolean;
  permissionsLoaded: boolean;
  roleForm: RoleFormState;
  roles: Role[];
  gerencias: Gerencia[];
  updatePermissionCatalog: (
    permissionId: number,
    payload: PermissionCatalogFormState
  ) => Promise<boolean>;
  updateRoleCatalog: (
    roleId: number,
    payload: { name: string; description: string }
  ) => Promise<boolean>;
  selectRole: (roleId: number | null) => void;
  selectUserFormGerencia: (gerenciaName: string) => void;
  session: AdminModuleSession;
  setRoleForm: Dispatch<SetStateAction<RoleFormState>>;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  unassignPermissionFromRole: (
    roleId: number,
    permissionId: number
  ) => Promise<boolean>;
  availableUserFormCargos: Cargo[];
  userForm: UserFormState;
  users: UserRead[];
};
