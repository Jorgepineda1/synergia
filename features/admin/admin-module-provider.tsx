"use client";

import { createContext, useContext } from "react";

import { useAdminModuleState } from "@/features/admin/module/use-admin-module-state";
import type {
  AdminModuleContextValue,
  AdminPermission
} from "@/features/admin/module/types";

const AdminModuleContext = createContext<AdminModuleContextValue | null>(null);

export function AdminModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const value = useAdminModuleState();

  return (
    <AdminModuleContext.Provider value={value}>
      {children}
    </AdminModuleContext.Provider>
  );
}

export function useAdminModuleContext() {
  const context = useContext(AdminModuleContext);

  if (!context) {
    throw new Error("useAdminModuleContext must be used within AdminModuleProvider");
  }

  return context;
}

export type { AdminPermission };
