"use client";

import Link from "next/link";

import { getMenuItemIcon } from "@/components/layout/sidebar/icons";
import { getItemActive } from "@/components/layout/sidebar/utils";
import {
  isLinkItem,
  type MenuItem
} from "@/components/layout/top-nav/types";

type SidebarMenuItemButtonProps = {
  item: MenuItem;
  pathname?: string;
  compact?: boolean;
  onNavigate?: () => void;
};

export function SidebarMenuItemButton({
  item,
  pathname,
  compact = false,
  onNavigate
}: SidebarMenuItemButtonProps) {
  const active = getItemActive(pathname, item.href);
  const containerClasses = compact
    ? `group flex h-12 w-12 items-center justify-center rounded-2xl border transition ${
        active
          ? "border-brand-primary/20 bg-gradient-to-br from-brand-primary to-[#13385b] text-white shadow-[0_18px_45px_-30px_rgba(20,68,108,0.95)]"
          : "border-black/5 bg-[#eef2f5]/92 text-brand-gray hover:border-brand-primary/20 hover:bg-brand-primary hover:text-white hover:shadow-[0_18px_45px_-30px_rgba(20,68,108,0.75)]"
      }`
    : `group flex items-start gap-3 rounded-2xl border px-4 py-3 transition ${
        active
          ? "border-brand-primary/25 bg-gradient-to-r from-brand-primary to-[#13385b] text-white shadow-[0_18px_45px_-30px_rgba(20,68,108,0.95)]"
          : "border-black/5 bg-[#eef2f5]/92 text-ink hover:border-brand-primary/20 hover:bg-brand-primary hover:text-white hover:shadow-[0_18px_45px_-30px_rgba(20,68,108,0.75)]"
      }`;
  const iconClasses = compact
    ? ""
    : `mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
        active
          ? "bg-white/14 text-white"
          : "bg-white/75 text-brand-primary group-hover:bg-brand-primary group-hover:text-white"
      }`;
  const icon = getMenuItemIcon(item);
  const titleClasses = active
    ? "block text-base font-semibold text-white"
    : "block text-base font-semibold text-ink group-hover:text-white";
  const descriptionClasses = active
    ? "mt-1 block text-sm text-white/82"
    : "mt-1 block text-sm text-brand-gray transition-colors group-hover:text-white";

  if (isLinkItem(item)) {
    return (
      <Link
        href={item.href}
        onClick={(event) => {
          if (compact) {
            event.stopPropagation();
          }
          onNavigate?.();
        }}
        className={containerClasses}
        title={compact ? item.label : undefined}
        aria-label={compact ? item.label : undefined}
      >
        {compact ? <span className="scale-[0.95]">{icon}</span> : <span className={iconClasses}>{icon}</span>}
        {compact ? null : (
          <span className="min-w-0">
            <span className={titleClasses}>{item.label}</span>
            <span className={descriptionClasses}>{item.description}</span>
          </span>
        )}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        if (compact) {
          event.stopPropagation();
        }
        item.action?.();
        onNavigate?.();
      }}
      disabled={item.disabled}
      className={`${containerClasses} text-left disabled:cursor-not-allowed disabled:opacity-60`}
      title={compact ? item.label : undefined}
      aria-label={compact ? item.label : undefined}
    >
      {compact ? <span className="scale-[0.95]">{icon}</span> : <span className={iconClasses}>{icon}</span>}
      {compact ? null : (
        <span className="min-w-0">
          <span className={titleClasses}>{item.label}</span>
          <span className={descriptionClasses}>{item.description}</span>
        </span>
      )}
    </button>
  );
}
