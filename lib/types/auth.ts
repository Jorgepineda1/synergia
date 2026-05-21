import type { UserPublic } from "@/lib/types/user";

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  user: UserPublic;
};

export type RegisterRequest = {
  username: string;
  email: string;
  full_name: string;
  password: string;
};

export type RegisterResponse = {
  message: string;
  user: UserPublic;
};

export type VerifyEmailResponse = {
  message: string;
  user: UserPublic;
};

export type ResendVerificationResponse = {
  message: string;
};
