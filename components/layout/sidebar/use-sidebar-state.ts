"use client";

import { useCallback, useEffect, useState } from "react";

import type { NavMenu } from "@/components/layout/top-nav/types";
import { getItemActive } from "@/components/layout/sidebar/utils";

const defaultOpenSections = {
  admin: false,
  cuenta: false
};

type UseSidebarStateParams = {
  pathname?: string;
  primaryMenus: NavMenu[];
  accountMenu: NavMenu | null;
};

export function useSidebarState({
  pathname,
  primaryMenus: _primaryMenus,
  accountMenu: _accountMenu
}: UseSidebarStateParams) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [openSections, setOpenSections] =
    useState<Record<string, boolean>>(defaultOpenSections);

  const resetSections = useCallback(() => {
    setOpenSections(defaultOpenSections);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (collapsed) {
      resetSections();
    }
  }, [collapsed, resetSections]);

  const toggleSection = useCallback((sectionId: string) => {
    setOpenSections((previous) => ({
      ...previous,
      [sectionId]: !previous[sectionId]
    }));
  }, []);

  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    resetSections();
  }, [resetSections]);

  const toggleMobile = useCallback(() => {
    setMobileOpen((previous) => !previous);
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((previous) => {
      if (!previous) {
        resetSections();
      }

      return !previous;
    });
  }, [resetSections]);

  return {
    mobileOpen,
    collapsed,
    openSections,
    setMobileOpen,
    closeMobile,
    toggleMobile,
    toggleCollapsed,
    toggleSection
  };
}
