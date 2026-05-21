import type { AuthSessionAccess } from "@/lib/auth/session-access";

const PUBLIC_PATHS = new Set(["/", "/login", "/register", "/verify-email"]);

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.has(pathname);
}

export function getDefaultAuthenticatedPath(access: AuthSessionAccess) {
  if (access.canViewAreaOperator && !access.isRoot) {
    return "/area-operator";
  }

  if (access.canViewHr && !access.isRoot) {
    return "/rrhh";
  }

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

  if (pathname.startsWith("/rrhh") && !access.canViewHr) {
    return getDefaultAuthenticatedPath(access);
  }

  if (pathname.startsWith("/rrhh/puestos-fisicos") && !access.canViewHr && !access.canReadPuestos) {
    return getDefaultAuthenticatedPath(access);
  }

  if (pathname.startsWith("/area-operator") && !access.canViewAreaOperator) {
    return getDefaultAuthenticatedPath(access);
  }

  if (
    pathname.startsWith("/area-operator/puestos-fisicos") &&
    !access.canViewSgPuestos
  ) {
    return access.canViewAreaOperator ? "/area-operator" : getDefaultAuthenticatedPath(access);
  }

  return null;
}
