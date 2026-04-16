"use client";

import { createRequiredContext } from "@/components/providers/create-required-context";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { AuthSessionContextValue } from "@/lib/auth/session-types";

const [AuthSessionContextProvider, useAuthSessionContext] =
  createRequiredContext<AuthSessionContextValue>("AuthSessionContext");

export function AuthSessionProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const session = useAuthSession();

  return <AuthSessionContextProvider value={session}>{children}</AuthSessionContextProvider>;
}

export { useAuthSessionContext };
