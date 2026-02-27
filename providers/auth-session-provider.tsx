"use client";

import { createContext, useContext } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";

type AuthSessionValue = ReturnType<typeof useAuthSession>;

const AuthSessionContext = createContext<AuthSessionValue | null>(null);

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
