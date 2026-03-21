"use client";

import { useMemo, useRef } from "react";

import { DesktopSidebar } from "@/components/layout/top-nav/desktop-sidebar";
import { buildTopNavMenus } from "@/components/layout/top-nav/menu-config";
import { MobileSidebar } from "@/components/layout/top-nav/mobile-sidebar";
import { useDesktopSidebarDismiss } from "@/components/layout/top-nav/use-desktop-sidebar-dismiss";
import { useSidebarState } from "@/components/layout/sidebar/use-sidebar-state";
import type { TopNavProps } from "@/components/layout/top-nav/types";

export function TopNav({
  canViewAdmin,
  currentUser,
  pathname,
  loading,
  onRefresh,
  onLogout
}: TopNavProps) {
  const desktopSidebarRef = useRef<HTMLDivElement | null>(null);
  const menus = useMemo(
    () =>
      buildTopNavMenus({
        canViewAdmin: Boolean(canViewAdmin),
        hasUser: Boolean(currentUser),
        loading,
        onRefresh
      }),
    [canViewAdmin, currentUser, loading, onRefresh]
  );
  const primaryMenus = useMemo(
    () => menus.filter((menu) => menu.id !== "cuenta"),
    [menus]
  );
  const accountMenu = useMemo(
    () => menus.find((menu) => menu.id === "cuenta") ?? null,
    [menus]
  );
  const {
    mobileOpen,
    collapsed,
    openSections,
    closeMobile,
    toggleMobile,
    toggleCollapsed,
    toggleSection
  } = useSidebarState({
    pathname,
    primaryMenus,
    accountMenu
  });
  useDesktopSidebarDismiss({
    collapsed,
    sidebarRef: desktopSidebarRef,
    onDismiss: toggleCollapsed
  });

  return (
    <>
      <DesktopSidebar
        currentUser={currentUser}
        pathname={pathname}
        primaryMenus={primaryMenus}
        accountMenu={accountMenu}
        openSections={openSections}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        onToggleSection={toggleSection}
        onNavigate={closeMobile}
        onLogout={onLogout}
        sidebarRef={desktopSidebarRef}
      />

      <MobileSidebar
        currentUser={currentUser}
        pathname={pathname}
        primaryMenus={primaryMenus}
        accountMenu={accountMenu}
        openSections={openSections}
        mobileOpen={mobileOpen}
        onToggleMobile={toggleMobile}
        onToggleCollapsed={toggleCollapsed}
        onToggleSection={toggleSection}
        onNavigate={closeMobile}
        onCloseMobile={closeMobile}
        onLogout={onLogout}
      />
    </>
  );
}
