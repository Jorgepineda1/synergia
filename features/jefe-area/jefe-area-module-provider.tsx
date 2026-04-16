"use client";

import { createRequiredContext } from "@/components/providers/create-required-context";
import { useJefeAreaModuleState } from "@/features/jefe-area/module/use-jefe-area-module-state";
import type { JefeAreaModuleContextValue } from "@/features/jefe-area/module/use-jefe-area-module-state";

const [JefeAreaModuleContextProvider, useJefeAreaModuleContext] =
  createRequiredContext<JefeAreaModuleContextValue>("JefeAreaModuleContext");

export function JefeAreaModuleProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const value = useJefeAreaModuleState();

  return (
    <JefeAreaModuleContextProvider value={value}>
      {children}
    </JefeAreaModuleContextProvider>
  );
}

export { useJefeAreaModuleContext };
