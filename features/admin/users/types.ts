import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { Role } from "@/lib/types/role";
import type { Gerencia } from "@/lib/types/user";
import type { UserFormState } from "@/features/admin/module/types";

export type UpdateUserPayload = {
  email?: string;
  full_name?: string;
  role_id?: number | null;
};

export type UsersPanelProps = {
  users: import("@/lib/types/user").UserRead[];
  roles: Role[];
  gerencias: Gerencia[];
  availableCargos: Cargo[];
  canManageUsers: boolean;
  loading: boolean;
  userForm: UserFormState;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  onCreateUser: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateUser: (userId: number, payload: UpdateUserPayload) => Promise<void>;
  onSelectRole: (roleId: number) => void;
  onSelectGerencia: (gerenciaName: string) => void;
};

export type UserEditorState = {
  fullName: string;
  email: string;
  roleId: number | null;
};
