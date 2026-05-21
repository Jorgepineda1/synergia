import type { Role } from "@/lib/types/role";

export type Gerencia = {
  id: number;
  name: string;
  description: string | null;
  state: boolean;
};

export type Area = {
  id: number;
  name: string;
  state: boolean;
  id_responsable: number | null;
  gerencia: Gerencia;
};

export type Cargo = {
  id: number;
  name: string;
  description: string | null;
  state: boolean;
  area: Area;
};

export type UserRead = {
  id: number;
  username: string;
  email: string;
  full_name: string;
  is_active: boolean;
  state: boolean;
  empleado_id: number | null;
  role: Role | null;
  cargo: Cargo | null;
  area: Area | null;
};

export type UserSession = UserRead;

export type UserPublic = {
  id: number;
  username: string;
  email: string;
  full_name: string;
  is_active: boolean;
  role: string | null;
};

type UserPublicLike = Omit<UserPublic, "role"> & {
  role?: string | Role | { name?: string | null } | null;
};

export function normalizeUserPublic(user: UserPublicLike): UserPublic {
  return {
    ...user,
    role:
      typeof user.role === "string"
        ? user.role
        : user.role && typeof user.role.name === "string" && user.role.name.trim()
          ? user.role.name
          : null
  };
}
