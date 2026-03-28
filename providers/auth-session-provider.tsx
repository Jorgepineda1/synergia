"use client";

import { createContext, useContext } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";
import type { AuthSessionContextValue } from "@/lib/auth/session-types";

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const session = useAuthSession();

  return (
    <AuthSessionContext.Provider value={session}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSessionContext() {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error("useAuthSessionContext must be used within AuthSessionProvider");
  }

  return context;
}
