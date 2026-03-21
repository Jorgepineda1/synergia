"use client";

import { SidebarMenuItemButton } from "@/components/layout/sidebar/menu-item-button";
import type { NavMenu } from "@/components/layout/top-nav/types";

type SidebarMenuSectionProps = {
  menu: NavMenu;
  pathname?: string;
  compact?: boolean;
  onNavigate?: () => void;
};

export function SidebarMenuSection({
  menu,
  pathname,
  compact = false,
  onNavigate
}: SidebarMenuSectionProps) {
  if (compact) {
    return (
      <section className="rounded-[1.75rem] border border-black/5 bg-sand/55 p-2">
        <div className="grid justify-items-center gap-2">
          {menu.items.map((item) => (
            <SidebarMenuItemButton
              key={item.label}
              item={item}
              pathname={pathname}
              compact
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="grid gap-3">
      {menu.items.map((item) => (
        <SidebarMenuItemButton
          key={item.label}
          item={item}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </section>
  );
}
