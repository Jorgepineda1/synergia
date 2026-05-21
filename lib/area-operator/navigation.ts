const RETURN_PATH_KEY = "area-operator:return-path";

export const AREA_OPERATOR_RETURN_PATHS = [
  "/area-operator",
  "/area-operator/empleados",
  "/area-operator/solicitudes",
  "/area-operator/activos"
] as const;

export const AREA_OPERATOR_DEFAULT_RETURN = "/area-operator/solicitudes";

export function isAllowedAreaOperatorReturnPath(path: string): boolean {
  if (/^\/area-operator\/solicitudes\/\d+/.test(path)) return false;
  if (/^\/area-operator\/empleados\/\d+/.test(path)) return false;
  return (AREA_OPERATOR_RETURN_PATHS as readonly string[]).includes(path);
}

/** Guarda la ruta a la que debe volver el detalle (listado anterior). */
export function setAreaOperatorReturnPath(path: string) {
  if (typeof window === "undefined") return;
  if (!isAllowedAreaOperatorReturnPath(path)) return;
  sessionStorage.setItem(RETURN_PATH_KEY, path);
}

/** Lee la ruta guardada o usa el valor por defecto. */
export function getAreaOperatorReturnPath(
  fallback: string = AREA_OPERATOR_DEFAULT_RETURN
): string {
  if (typeof window === "undefined") return fallback;
  const stored = sessionStorage.getItem(RETURN_PATH_KEY);
  if (stored && isAllowedAreaOperatorReturnPath(stored)) {
    return stored;
  }
  return fallback;
}

export function labelForReturnPath(path: string): string {
  if (path === "/area-operator" || path === "/area-operator/") {
    return "Volver al inicio";
  }
  if (path.startsWith("/area-operator/empleados")) {
    return "Volver a empleados";
  }
  if (path.startsWith("/area-operator/activos")) {
    return "Volver a activos";
  }
  return "Volver a solicitudes";
}

/** Estilo corporativo para el botón Volver (operador de área). */
export const AREA_OPERATOR_BACK_BUTTON_CLASS =
  "relative z-10 inline-flex items-center gap-2 rounded-2xl border border-brand-primary/40 bg-gradient-to-br from-brand-primary/14 via-white to-brand-primary/8 px-4 py-2.5 text-sm font-semibold text-ink shadow-[0_10px_28px_-18px_rgba(20,68,108,0.55)] transition hover:border-brand-primary hover:bg-brand-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";
