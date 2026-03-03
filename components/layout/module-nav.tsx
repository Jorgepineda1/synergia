"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type ModuleNavItem = {
  href: string;
  label: string;
  description: string;
};

export function ModuleNav({
  title,
  subtitle,
  items
}: {
  title: string;
  subtitle: string;
  items: ModuleNavItem[];
}) {
  const pathname = usePathname();

  return (
    <section className="rounded-[2rem] border border-white/80 bg-white/80 p-5 shadow-[0_25px_80px_-55px_rgba(14,17,22,0.55)] backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand.primary">
            {title}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            {subtitle}
          </h1>
        </div>

        <nav className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-2xl border px-4 py-3 text-sm transition ${
                  isActive
                    ? "border-brand.primary/30 bg-brand.primary text-white shadow-[0_18px_40px_-28px_rgba(86,162,164,0.95)]"
                    : "border-black/5 bg-sand/60 text-ink hover:border-brand.primary/20 hover:bg-brand.primary/5"
                }`}
              >
                <p className="font-semibold">{item.label}</p>
                <p className={`mt-1 text-xs ${isActive ? "text-white/80" : "text-brand.gray"}`}>
                  {item.description}
                </p>
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
