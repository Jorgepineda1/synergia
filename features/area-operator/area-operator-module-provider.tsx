"use client";

import { createRequiredContext } from "@/components/providers/create-required-context";
import { useAreaOperatorModuleState } from "@/features/area-operator/module/use-area-operator-module-state";
import type { AreaOperatorModuleContextValue } from "@/features/area-operator/module/use-area-operator-module-state";

const [AreaOperatorModuleContextProvider, useAreaOperatorModuleContext] =
  createRequiredContext<AreaOperatorModuleContextValue>("AreaOperatorModuleContext");

export function AreaOperatorModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const value = useAreaOperatorModuleState();

  return (
    <AreaOperatorModuleContextProvider value={value}>
      {children}
    </AreaOperatorModuleContextProvider>
  );
}

export { useAreaOperatorModuleContext };
