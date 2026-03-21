"use client";

import type { RefObject } from "react";
import { useEffect } from "react";

type UseDesktopSidebarDismissParams = {
  collapsed: boolean;
  sidebarRef: RefObject<HTMLDivElement | null>;
  onDismiss: () => void;
};

export function useDesktopSidebarDismiss({
  collapsed,
  sidebarRef,
  onDismiss
}: UseDesktopSidebarDismissParams) {
  useEffect(() => {
    if (collapsed) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Node)) return;
      if (sidebarRef.current?.contains(target)) return;

      onDismiss();
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [collapsed, onDismiss, sidebarRef]);
}
