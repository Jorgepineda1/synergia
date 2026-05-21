import type { MenuItem } from "@/components/layout/top-nav/types";

export function resolveActiveHref(
  pathname: string | undefined,
  hrefs: string[]
): string | null {
  if (!pathname) return null;

  const uniqueHrefs = [...new Set(hrefs.filter(Boolean))].sort(
    (left, right) => right.length - left.length
  );

  for (const href of uniqueHrefs) {
    if (pathname === href || pathname.startsWith(`${href}/`)) {
      return href;
    }
  }

  return null;
}

export function getItemActive(
  pathname: string | undefined,
  href?: string,
  allHrefs?: string[]
) {
  if (!pathname || !href) return false;

  if (allHrefs && allHrefs.length > 0) {
    return resolveActiveHref(pathname, allHrefs) === href;
  }

  if (pathname === href) return true;
  return pathname.startsWith(`${href}/`);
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
