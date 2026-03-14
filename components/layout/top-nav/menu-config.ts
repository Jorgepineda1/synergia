import type { NavMenu } from "@/components/layout/top-nav/types";

export function buildTopNavMenus({
  hasUser,
  loading,
  onRefresh
}: {
  hasUser: boolean;
  loading?: boolean;
  onRefresh?: () => void;
}): NavMenu[] {
  if (!hasUser) return [];

  return [
    {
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
    },
    {
      id: "cuenta",
      label: "Cuenta",
      items: [
        {
          href: "/admin/profile",
          label: "Perfil",
          description: "Modificar perfil de usuarios"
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
