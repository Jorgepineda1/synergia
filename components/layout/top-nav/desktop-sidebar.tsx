"use client";

import type { RefObject } from "react";

import { SidebarShell } from "@/components/layout/sidebar/sidebar-shell";
import type { NavMenu, TopNavProps } from "@/components/layout/top-nav/types";

type DesktopSidebarProps = {
  currentUser: TopNavProps["currentUser"];
  pathname?: string;
  primaryMenus: NavMenu[];
  accountMenu: NavMenu | null;
  openSections: Record<string, boolean>;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onToggleSection: (sectionId: string) => void;
  onNavigate: () => void;
  onLogout?: () => void;
  sidebarRef: RefObject<HTMLDivElement | null>;
};

export function DesktopSidebar({
  currentUser,
  pathname,
  primaryMenus,
  accountMenu,
  openSections,
  collapsed,
  onToggleCollapsed,
  onToggleSection,
  onNavigate,
  onLogout,
  sidebarRef
}: DesktopSidebarProps) {
  return (
    <div className="hidden h-full w-[92px] shrink-0 overflow-visible lg:block">
      <div ref={sidebarRef} className="relative h-full w-[320px]">
        <div
          className={`absolute inset-y-0 left-0 w-[92px] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            collapsed
              ? "translate-x-0 opacity-100"
              : "-translate-x-3 opacity-0 pointer-events-none"
          }`}
        >
          <SidebarShell
            currentUser={currentUser}
            pathname={pathname}
            primaryMenus={primaryMenus}
            accountMenu={accountMenu}
            openSections={openSections}
            collapsed
            onToggleCollapsed={onToggleCollapsed}
            onToggleSection={onToggleSection}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
        </div>

        <div
          className={`absolute inset-y-0 left-0 z-20 w-[320px] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            collapsed
              ? "-translate-x-5 opacity-0 pointer-events-none"
              : "translate-x-0 opacity-100"
          }`}
        >
          <SidebarShell
            currentUser={currentUser}
            pathname={pathname}
            primaryMenus={primaryMenus}
            accountMenu={accountMenu}
            openSections={openSections}
            collapsed={false}
            onToggleCollapsed={onToggleCollapsed}
            onToggleSection={onToggleSection}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
        </div>
      </div>
    </div>
  );
}
