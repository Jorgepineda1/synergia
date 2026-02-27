import type { Role } from "@/lib/types/role";

export type UserRead = {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  roles: Role[];
};

export type UserPublic = {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  roles: string[];
};
