import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { DocumentType, Employee } from "@/lib/types/employee";
import type { UpdateUserPayload } from "@/lib/services/admin";
import type { Role } from "@/lib/types/role";
import type { Gerencia } from "@/lib/types/user";
import type { UserFormState } from "@/features/admin/module/types";

export type UsersPanelProps = {
  users: import("@/lib/types/user").UserRead[];
  employees: Employee[];
  roles: Role[];
  gerencias: Gerencia[];
  cargos: Cargo[];
  availableCargos: Cargo[];
  canCreateUsers: boolean;
  canUpdateUsers: boolean;
  loading: boolean;
  dataLoading: boolean;
  userForm: UserFormState;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  onCreateUser: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateUser: (userId: number, payload: UpdateUserPayload) => Promise<void>;
  onSelectRole: (roleId: number | null) => void;
  onSelectGerencia: (gerenciaName: string) => void;
};

export type UserEditorState = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  roleId: number | null;
  employmentMode: "keep" | "existing" | "new";
  empleadoId: string;
  gerenciaName: string;
  cargoId: string;
  tipoDocumento: DocumentType;
  numeroDocumento: string;
  jefeId: string;
};
