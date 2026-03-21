"use client";

import Image from "next/image";

import { SidebarAccountPanel } from "@/components/layout/sidebar/account-panel";
import { SidebarMenuSection } from "@/components/layout/sidebar/menu-section";
import { getInitials } from "@/components/layout/sidebar/utils";
import type { NavMenu, TopNavProps } from "@/components/layout/top-nav/types";

type SidebarShellProps = {
  currentUser: TopNavProps["currentUser"];
  pathname?: string;
  primaryMenus: NavMenu[];
  accountMenu: NavMenu | null;
  openSections: Record<string, boolean>;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onToggleSection: (sectionId: string) => void;
  onNavigate?: () => void;
  onLogout?: () => void;
};

export function SidebarShell({
  currentUser,
  pathname,
  primaryMenus,
  accountMenu,
  openSections,
  collapsed = false,
  onToggleCollapsed,
  onToggleSection,
  onNavigate,
  onLogout
}: SidebarShellProps) {
  return (
    <aside
      onClick={collapsed ? onToggleCollapsed : undefined}
      className={`flex h-full min-h-0 w-full max-w-full flex-col overflow-y-auto overflow-x-hidden rounded-[2rem] border border-white/80 bg-white/86 shadow-[0_30px_90px_-55px_rgba(14,17,22,0.65)] backdrop-blur ${
        collapsed ? "cursor-pointer" : ""
      }`}
    >
      <div className={`border-b border-black/5 ${collapsed ? "px-3 pb-4 pt-4" : "px-5 pb-5 pt-6"}`}>
        <div
          className={`flex ${collapsed ? "flex-col items-center gap-3" : "items-start justify-between gap-3"}`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-white shadow-[0_14px_35px_-24px_rgba(20,68,108,0.9)]">
            <Image
              src="/brand/light/logo-icon-64.png"
              alt="Sinergia Financiera"
              width={36}
              height={36}
              priority
            />
          </div>
          {collapsed ? null : (
            <>
              <div className="min-w-0 flex-1 pt-1">
                <p className="truncate text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
                  Sinergia Financiera
                </p>
                <p className="mt-1 text-sm text-brand-gray">
                  LabSoft · Plataforma de onboarding administrativo
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className={`min-h-0 flex-1 ${collapsed ? "px-3 py-4" : "px-4 py-5"}`}>
        <div className="grid gap-3">
          {primaryMenus.map((menu) => (
            <SidebarMenuSection
              key={menu.id}
              menu={menu}
              pathname={pathname}
              compact={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

      {!collapsed && currentUser && accountMenu ? (
        <SidebarAccountPanel
          currentUser={currentUser}
          accountMenu={accountMenu}
          pathname={pathname}
          open={openSections.cuenta ?? false}
          onToggle={() => onToggleSection("cuenta")}
          onNavigate={onNavigate}
          onLogout={onLogout}
        />
      ) : collapsed && currentUser ? (
        <div className="border-t border-black/5 px-3 py-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-brand-primary to-[#1c9454] text-lg font-semibold text-white shadow-[0_18px_35px_-24px_rgba(20,68,108,0.95)]"
            aria-label="Mostrar menu lateral"
            title={currentUser.full_name || currentUser.username}
          >
            {getInitials(currentUser.full_name, currentUser.username)}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
