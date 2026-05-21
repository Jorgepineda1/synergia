import type { AuthSessionAccess } from "@/lib/auth/session-access";
import type { UserSession } from "@/lib/types/user";

export type TopNavProps = {
  currentUser: UserSession | null;
  access: Pick<
    AuthSessionAccess,
    | "canViewAdmin"
    | "canViewHr"
    | "canReadPuestos"
    | "canViewSgPuestos"
    | "canViewAreaOperator"
    | "canViewJefeArea"
  >;
  pathname?: string;
  loading?: boolean;
  onRefresh?: () => void;
  onLogout?: () => void;
};

export type MenuItem = {
  href?: string;
  label: string;
  description: string;
  action?: () => void;
  disabled?: boolean;
};

export type NavMenu = {
  id: string;
  label: string;
  items: MenuItem[];
};

export function isLinkItem(item: MenuItem): item is MenuItem & { href: string } {
  return typeof item.href === "string";
}
