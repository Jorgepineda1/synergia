"use client";

import Image from "next/image";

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
      <div className="fixed inset-x-3 top-3 z-30 lg:hidden">
        <div className="rounded-[1.75rem] border border-white/80 bg-white/88 p-3 shadow-[0_22px_70px_-45px_rgba(14,17,22,0.6)] backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[1.1rem] bg-white shadow-[0_14px_35px_-24px_rgba(20,68,108,0.9)]">
                <Image
                  src="/brand/light/logo-icon-64.png"
                  alt="Sinergia Financiera"
                  width={32}
                  height={32}
                  priority
                />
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
          className="fixed inset-0 z-20 overflow-hidden bg-[rgba(11,30,46,0.24)] px-3 pb-3 pt-20 lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseMobile();
            }
          }}
        >
          <div className="h-full w-full max-w-full overflow-hidden rounded-[2rem] shadow-[0_30px_90px_-55px_rgba(14,17,22,0.65)] transition duration-300">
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
