"use client";

import { createRequiredContext } from "@/components/providers/create-required-context";
import { useAdminModuleState } from "@/features/admin/module/use-admin-module-state";
import type {
  AdminModuleContextValue,
  AdminPermission
} from "@/features/admin/module/types";

const [AdminModuleContextProvider, useAdminModuleContext] =
  createRequiredContext<AdminModuleContextValue>("AdminModuleContext");

export function AdminModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const value = useAdminModuleState();

  return <AdminModuleContextProvider value={value}>{children}</AdminModuleContextProvider>;
}

export { useAdminModuleContext };
export type { AdminPermission };
