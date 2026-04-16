"use client";

import { createContext, use, type ReactNode } from "react";

export function createRequiredContext<Value>(displayName: string) {
  const Context = createContext<Value | null>(null);
  Context.displayName = displayName;

  function Provider({
    children,
    value
  }: {
    children: ReactNode;
    value: Value;
  }) {
    return <Context.Provider value={value}>{children}</Context.Provider>;
  }

  function useRequiredContext() {
    const context = use(Context);

    if (context === null) {
      throw new Error(`use${displayName} must be used within ${displayName}Provider`);
    }

    return context;
  }

  return [Provider, useRequiredContext] as const;
}
