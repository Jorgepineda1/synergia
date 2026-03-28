import type { AuthSessionAccess } from "@/lib/auth/session-access";

const PUBLIC_PATHS = new Set(["/", "/login", "/register"]);

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.has(pathname);
}

export function getDefaultAuthenticatedPath(access: AuthSessionAccess) {
  return access.canViewAdmin ? "/admin" : "/profile";
}

export function getSessionRedirectPath(
  pathname: string,
  access: AuthSessionAccess
) {
  if (!access.isAuthenticated) {
    return isPublicPath(pathname) ? null : "/login";
  }

  if (isPublicPath(pathname)) {
    return getDefaultAuthenticatedPath(access);
  }

  if (pathname.startsWith("/admin") && !access.canViewAdmin) {
    return getDefaultAuthenticatedPath(access);
  }

  return null;
}
