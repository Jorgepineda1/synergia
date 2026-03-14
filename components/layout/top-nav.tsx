"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

import { buildTopNavMenus } from "@/components/layout/top-nav/menu-config";
import { TopNavMenuPopover } from "@/components/layout/top-nav/menu-popover";
import type { TopNavProps } from "@/components/layout/top-nav/types";

export function TopNav({
  canViewAdmin,
  currentUser,
  pathname,
  loading,
  onRefresh,
  onLogout
}: TopNavProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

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

  return (
    <header className="sticky top-0 z-20 border-b border-white/70 bg-white/80 shadow-[0_20px_70px_-45px_rgba(14,17,22,0.6)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/light/logo-icon-64.png"
              alt="Sinergia Financiera"
              width={40}
              height={40}
              priority
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
                Sinergia Financiera
              </p>
              <p className="mt-1 text-sm text-brand-gray">
                LabSoft · Plataforma de onboarding administrativo
              </p>
            </div>
          </div>
          {currentUser ? (
            <div className="rounded-full border border-brand-primary/15 bg-brand-primary/5 px-3 py-1.5 text-sm font-semibold text-brand-primary">
              {currentUser.username}
            </div>
          ) : null}
        </div>

        {currentUser ? (
          <nav className="flex flex-wrap gap-3">
            {menus.map((menu) => {
              const active = menu.items.some(
                (item) => item.href && (pathname === item.href || pathname?.startsWith(item.href))
              );
              const isOpen = openMenu === menu.id;

              return (
                <div key={menu.id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((previous) => (previous === menu.id ? null : menu.id))}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active || isOpen
                        ? "bg-brand-primary text-white shadow-sm"
                        : "border border-black/10 bg-white text-ink hover:border-brand-primary/25 hover:text-brand-primary"
                    }`}
                  >
                    {menu.label}
                  </button>

                  {isOpen ? (
                    <TopNavMenuPopover
                      currentUser={currentUser}
                      menu={menu}
                      pathname={pathname}
                      onLogout={onLogout}
                      onClose={() => setOpenMenu(null)}
                    />
                  ) : null}
                </div>
              );
            })}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
