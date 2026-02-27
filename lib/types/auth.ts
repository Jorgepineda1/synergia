import type { UserPublic } from "@/lib/types/user";

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  user: UserPublic;
};
