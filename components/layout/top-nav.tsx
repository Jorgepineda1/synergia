"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import type { UserSession } from "@/lib/types/user";

type TopNavProps = {
  currentUser: UserSession | null;
  pathname?: string;
  loading?: boolean;
  onRefresh?: () => void;
  onLogout?: () => void;
};

type MenuItem = {
  href?: string;
  label: string;
  description: string;
  action?: () => void;
  disabled?: boolean;
};

function isLinkItem(item: MenuItem): item is MenuItem & { href: string } {
  return typeof item.href === "string";
}

export function TopNav({
  currentUser,
  pathname,
  loading,
  onRefresh,
  onLogout
}: TopNavProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const menus = useMemo<Array<{ id: string; label: string; items: MenuItem[] }>>(
    () =>
      currentUser
        ? [
            {
              id: "admin",
              label: "Administración",
              items: [
                {
                  href: "/admin",
                  label: "Inicio",
                  description: "Resumen de sesión e integración"
                },
                {
                  href: "/admin/roles",
                  label: "Roles y permisos",
                  description: "Catálogo, detalle y permisos"
                },
                {
                  href: "/admin/usuarios",
                  label: "Usuarios",
                  description: "Altas y gestión operativa"
                },
                {
                  href: "/admin/estructura",
                  label: "Gerencias, áreas y cargos",
                  description: "Estructura organizacional"
                }
              ]
            },
            {
              id: "cuenta",
              label: "Cuenta",
              items: [
                {
                  label: "Actualizar sesión",
                  description: "Refresca datos del perfil y permisos",
                  action: onRefresh,
                  disabled: !onRefresh || loading
                }
              ]
            }
          ]
        : [],
    [currentUser, loading, onRefresh]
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
                    <div className="absolute left-0 top-[calc(100%+0.75rem)] w-[340px] rounded-[1.75rem] border border-white/90 bg-white/95 p-3 shadow-[0_35px_100px_-50px_rgba(14,17,22,0.65)] backdrop-blur">
                      <div className="grid gap-2">
                        {menu.items.map((item) =>
                          isLinkItem(item) ? (
                            <Link
                              key={`${menu.id}-${item.label}`}
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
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
                                setOpenMenu(null);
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
                                setOpenMenu(null);
                              }}
                              className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white"
                            >
                              Cerrar sesión
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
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
