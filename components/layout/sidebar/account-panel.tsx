"use client";

import { useMemo } from "react";

import type { UserSession } from "@/lib/types/user";

import { ChevronIcon, LogoutIcon } from "@/components/layout/sidebar/icons";
import { SidebarMenuItemButton } from "@/components/layout/sidebar/menu-item-button";
import { getInitials, resolveActiveHref } from "@/components/layout/sidebar/utils";
import { isLinkItem, type NavMenu } from "@/components/layout/top-nav/types";

type SidebarAccountPanelProps = {
  currentUser: UserSession;
  accountMenu: NavMenu;
  pathname?: string;
  open: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  onLogout?: () => void;
};

export function SidebarAccountPanel({
  currentUser,
  accountMenu,
  pathname,
  open,
  onToggle,
  onNavigate,
  onLogout
}: SidebarAccountPanelProps) {
  const activeHref = useMemo(
    () =>
      resolveActiveHref(
        pathname,
        accountMenu.items.filter(isLinkItem).map((item) => item.href)
      ),
    [accountMenu.items, pathname]
  );

  return (
    <div className="relative z-10 border-t border-black/5 bg-[linear-gradient(180deg,#f8fbfc_0%,#eef5f7_100%)] p-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-[1.75rem] border border-brand-primary/10 bg-white p-4 text-left shadow-[0_18px_45px_-34px_rgba(14,17,22,0.28)] transition hover:border-brand-primary/20"
      >
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-brand-primary to-[#1c9454] text-lg font-semibold text-white shadow-[0_18px_35px_-24px_rgba(20,68,108,0.95)]">
          {getInitials(currentUser.full_name, currentUser.username)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-ink">
            {currentUser.full_name || currentUser.username}
          </p>
          <p className="truncate text-sm text-brand-gray">{currentUser.email}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sand/80 text-brand-primary">
          <ChevronIcon open={open} />
        </span>
      </button>

      {open ? (
        <div className="mt-4 grid max-h-[min(44vh,360px)] gap-3 overflow-y-auto rounded-[1.75rem] border border-black/5 bg-white p-3 shadow-[0_22px_50px_-36px_rgba(14,17,22,0.35)]">
          <div className="rounded-2xl border border-black/5 bg-[#f8fafb] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gray">
              Perfil
            </p>
            <p className="mt-2 text-lg font-semibold text-ink">
              {currentUser.full_name || currentUser.username}
            </p>
            <p className="mt-1 text-sm text-brand-gray">{currentUser.email}</p>
            <div className="mt-3">
              <span className="rounded-full border border-brand-primary/15 bg-white px-3 py-1 text-xs font-semibold text-brand-primary">
                {currentUser.role?.name ?? "Sin rol"}
              </span>
            </div>
          </div>

          {accountMenu.items.map((item) => (
            <SidebarMenuItemButton
              key={item.label}
              item={item}
              activeHref={activeHref}
              onNavigate={onNavigate}
            />
          ))}

          {onLogout ? (
            <button
              type="button"
              onClick={() => {
                onNavigate?.();
                onLogout();
              }}
              className="group flex items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-left text-white transition hover:bg-[#09131d]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                <LogoutIcon />
              </span>
              <span>
                <span className="block text-base font-semibold">Cerrar sesion</span>
                <span className="mt-1 block text-sm text-white/72">
                  Finaliza tu sesion segura en la plataforma.
                </span>
              </span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
