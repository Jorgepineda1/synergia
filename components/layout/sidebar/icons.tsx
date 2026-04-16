import type { MenuItem } from "@/components/layout/top-nav/types";

function MaterialSymbol({
  name,
  className = "text-[24px]"
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-rounded block shrink-0 select-none text-center align-middle leading-none ${className}`}
    >
      {name}
    </span>
  );
}

export function GridIcon() {
  return <MaterialSymbol name="grid_view" />;
}

export function UserIcon() {
  return <MaterialSymbol name="person" />;
}

export function RefreshIcon() {
  return <MaterialSymbol name="refresh" />;
}

export function LogoutIcon() {
  return <MaterialSymbol name="logout" />;
}

export function ChevronIcon({ open }: { open: boolean }) {
  return (
    <span className={`inline-flex transition ${open ? "rotate-180" : ""}`}>
      <MaterialSymbol name="expand_more" />
    </span>
  );
}

export function ChevronDirectionIcon({ collapsed }: { collapsed: boolean }) {
  return <MaterialSymbol name={collapsed ? "chevron_right" : "chevron_left"} />;
}

export function MenuIcon() {
  return <MaterialSymbol name="menu" />;
}

export function getMenuItemIcon(item: MenuItem) {
  if (item.action) return <RefreshIcon />;

  switch (item.href) {
    case "/admin":
      return <MaterialSymbol name="home" />;
    case "/admin/roles":
      return <MaterialSymbol name="admin_panel_settings" />;
    case "/admin/usuarios":
      return <MaterialSymbol name="groups" />;
    case "/admin/empleados":
      return <MaterialSymbol name="badge" />;
    case "/admin/estructura":
      return <MaterialSymbol name="account_tree" />;
    case "/rrhh":
      return <MaterialSymbol name="badge" />;
    case "/rrhh/procesos-ingreso":
      return <MaterialSymbol name="person_add" />;
    case "/profile":
      return <UserIcon />;
    default:
      return <GridIcon />;
  }
}
