"use client";

import { createRequiredContext } from "@/components/providers/create-required-context";
import { useHrModuleState } from "@/features/rrhh/module/use-hr-module-state";
import type { HrModuleContextValue } from "@/features/rrhh/module/types";

const [HrModuleContextProvider, useHrModuleContext] =
  createRequiredContext<HrModuleContextValue>("HrModuleContext");

export function HrModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const value = useHrModuleState();

  return <HrModuleContextProvider value={value}>{children}</HrModuleContextProvider>;
}

export { useHrModuleContext };
