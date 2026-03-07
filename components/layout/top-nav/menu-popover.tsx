import Link from "next/link";

import { isLinkItem, type NavMenu } from "@/components/layout/top-nav/types";
import type { UserSession } from "@/lib/types/user";

export function TopNavMenuPopover({
  currentUser,
  menu,
  onClose,
  onLogout,
  pathname
}: {
  currentUser: UserSession;
  menu: NavMenu;
  pathname?: string;
  onClose: () => void;
  onLogout?: () => void;
}) {
  return (
    <div className="absolute left-0 top-[calc(100%+0.75rem)] w-[340px] rounded-[1.75rem] border border-white/90 bg-white/95 p-3 shadow-[0_35px_100px_-50px_rgba(14,17,22,0.65)] backdrop-blur">
      <div className="grid gap-2">
        {menu.items.map((item) =>
          isLinkItem(item) ? (
            <Link
              key={`${menu.id}-${item.label}`}
              href={item.href}
              onClick={onClose}
              className={`rounded-2xl border px-4 py-3 transition ${
                pathname === item.href
                  ? "border-brand-primary/25 bg-brand-primary/5"
                  : "border-black/5 hover:border-brand-primary/20 hover:bg-sand/70"
              }`}
            >
              <p className="font-semibold text-ink">{item.label}</p>
              <p className="mt-1 text-xs text-brand-gray">{item.description}</p>
            </Link>
          ) : (
            <button
              key={`${menu.id}-${item.label}`}
              type="button"
              onClick={() => {
                item.action?.();
                onClose();
              }}
              disabled={item.disabled}
              className="rounded-2xl border border-black/5 px-4 py-3 text-left transition hover:border-brand-primary/20 hover:bg-sand/70 disabled:opacity-50"
            >
              <p className="font-semibold text-ink">{item.label}</p>
              <p className="mt-1 text-xs text-brand-gray">{item.description}</p>
            </button>
          )
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-black/5 bg-sand/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gray">
          Perfil
        </p>
        <p className="mt-2 text-sm font-semibold text-ink">
          {currentUser.full_name ?? currentUser.username}
        </p>
        <p className="mt-1 text-sm text-brand-gray">{currentUser.email}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="rounded-full border border-brand-primary/15 bg-white px-3 py-1 text-xs font-semibold text-brand-primary">
            {currentUser.role?.name ?? "Sin rol"}
          </span>
          {onLogout ? (
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white"
            >
              Cerrar sesion
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
