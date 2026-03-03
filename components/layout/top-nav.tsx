import Link from "next/link";

import { BrandLogo } from "@/components/brand/brand-logo";
import type { UserSession } from "@/lib/types/user";

type TopNavProps = {
  currentUser: UserSession | null;
  loading?: boolean;
  onRefresh?: () => void;
  onLogout?: () => void;
};

export function TopNav({
  currentUser,
  loading,
  onRefresh,
  onLogout
}: TopNavProps) {
  return (
    <header className="sticky top-4 z-20 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-[0_20px_70px_-45px_rgba(14,17,22,0.6)] backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-brand.primary/10">
            <BrandLogo compact />
          </div>
          <div className="min-w-0">
            <BrandLogo />
            <p className="mt-0.5 text-xs text-brand.gray">
              Sprint 1 · Login, roles y usuarios
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/login"
            className="rounded-full px-3 py-1.5 text-sm font-medium text-brand.gray hover:bg-brand.primary/8 hover:text-brand.primary"
          >
            Login
          </Link>
          <Link
            href="/admin"
            className="rounded-full px-3 py-1.5 text-sm font-medium text-brand.gray hover:bg-brand.primary/8 hover:text-brand.primary"
          >
            Admin
          </Link>
          {currentUser ? (
            <span className="rounded-full border border-brand.primary/15 bg-brand.primary/5 px-3 py-1 text-xs font-semibold text-brand.primary">
              {currentUser.username}
            </span>
          ) : null}
          {onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="rounded-xl border border-brand.primary/20 px-3 py-1.5 text-sm font-semibold text-brand.primary hover:bg-brand.primary/5 disabled:opacity-60"
            >
              Refrescar
            </button>
          ) : null}
          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="rounded-xl bg-ink px-3 py-1.5 text-sm font-semibold text-white"
            >
              Cerrar sesion
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
