import type { MenuItem } from "@/components/layout/top-nav/types";

export function getItemActive(pathname: string | undefined, href?: string) {
  if (!pathname || !href) return false;

  // Root module entries should only be active on their exact landing page.
  if (href === "/admin" || href === "/rrhh") return pathname === href;

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getInitials(name: string | null | undefined, username: string) {
  const source = name?.trim() || username;
  const initials = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || username.slice(0, 2).toUpperCase();
}

export function isActionItem(item: MenuItem) {
  return typeof item.action === "function";
}
