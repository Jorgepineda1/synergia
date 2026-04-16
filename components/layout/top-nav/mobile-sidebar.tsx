"use client";

import { BrandLogo } from "@/components/brand/brand-logo";
import { MenuIcon } from "@/components/layout/sidebar/icons";
import { SidebarShell } from "@/components/layout/sidebar/sidebar-shell";
import type { NavMenu, TopNavProps } from "@/components/layout/top-nav/types";

type MobileSidebarProps = {
  currentUser: TopNavProps["currentUser"];
  pathname?: string;
  primaryMenus: NavMenu[];
  accountMenu: NavMenu | null;
  openSections: Record<string, boolean>;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  onToggleCollapsed: () => void;
  onToggleSection: (sectionId: string) => void;
  onNavigate: () => void;
  onCloseMobile: () => void;
  onLogout?: () => void;
};

export function MobileSidebar({
  currentUser,
  pathname,
  primaryMenus,
  accountMenu,
  openSections,
  mobileOpen,
  onToggleMobile,
  onToggleCollapsed,
  onToggleSection,
  onNavigate,
  onCloseMobile,
  onLogout
}: MobileSidebarProps) {
  return (
    <>
      <div className="fixed inset-x-3 top-3 z-40 lg:hidden">
        <div className="surface-card rounded-[1.75rem] border p-3 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="surface-card-strong flex h-11 w-11 items-center justify-center rounded-[1.1rem] border">
                <BrandLogo compact className="h-8 w-8" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-primary">
                  Sinergia Financiera
                </p>
                <p className="truncate text-sm text-brand-gray">
                  Menu de navegacion
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMobile}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-primary/15 bg-brand-primary/5 text-brand-primary"
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[color:var(--overlay)] px-3 pb-3 pt-20 lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
        >
          <div className="min-h-[calc(100vh-6rem)] w-full max-w-full overflow-hidden rounded-[2rem] shadow-[0_30px_90px_-55px_rgba(14,17,22,0.65)] transition duration-300">
            <SidebarShell
              currentUser={currentUser}
              pathname={pathname}
              primaryMenus={primaryMenus}
              accountMenu={accountMenu}
              openSections={openSections}
              onToggleCollapsed={onToggleCollapsed}
              onToggleSection={onToggleSection}
              onNavigate={onNavigate}
              onLogout={onLogout}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
