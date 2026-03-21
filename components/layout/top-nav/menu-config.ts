import type { NavMenu } from "@/components/layout/top-nav/types";

export function buildTopNavMenus({
  canViewAdmin,
  hasUser,
  loading,
  onRefresh
}: {
  canViewAdmin: boolean;
  hasUser: boolean;
  loading?: boolean;
  onRefresh?: () => void;
}): NavMenu[] {
  if (!hasUser) return [];

  return [
    ...(canViewAdmin
      ? [{
      id: "admin",
      label: "Administracion",
      items: [
        {
          href: "/admin",
          label: "Inicio",
          description: "Resumen de sesion e integracion"
        },
        {
          href: "/admin/roles",
          label: "Roles y permisos",
          description: "Catalogo, detalle y permisos"
        },
        {
          href: "/admin/usuarios",
          label: "Usuarios",
          description: "Altas y gestion operativa"
        },
        {
          href: "/admin/estructura",
          label: "Gerencias, areas y cargos",
          description: "Estructura organizacional"
        }
      ]
    }]
      : []),
    {
      id: "cuenta",
      label: "Cuenta",
      items: [
        {
          href: "/profile",
          label: "Mi perfil",
          description: "Edita tu informacion personal y credenciales"
        },
        {
          label: "Actualizar sesion",
          description: "Refresca datos del perfil y permisos",
          action: onRefresh,
          disabled: !onRefresh || loading
        }
      ]
    }
  ];
}
