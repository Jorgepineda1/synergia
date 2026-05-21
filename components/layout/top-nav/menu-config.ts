import type { NavMenu } from "@/components/layout/top-nav/types";

type MenuContext = {
  access: {
    canViewAdmin: boolean;
    canViewHr: boolean;
    canReadPuestos: boolean;
    canViewSgPuestos: boolean;
    canViewAreaOperator: boolean;
    canViewJefeArea: boolean;
  };
  hasUser: boolean;
  pathname?: string;
  loading?: boolean;
  onRefresh?: () => void;
};

type MenuDefinition = {
  id: string;
  label: string;
  isVisible: (context: MenuContext) => boolean;
  items: (context: MenuContext) => NavMenu["items"];
};

const PRIMARY_MENU_DEFINITIONS: MenuDefinition[] = [
  {
    id: "admin",
    label: "Administracion",
    isVisible: ({ access }) => access.canViewAdmin,
    items: () => [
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
        href: "/admin/empleados",
        label: "Gestion de empleados",
        description: "Vista administrativa, inactivos y reactivacion"
      },
      {
        href: "/admin/estructura",
        label: "Gerencias, areas y cargos",
        description: "Estructura organizacional"
      },
      {
        href: "/admin/items",
        label: "Items",
        description: "Catalogo de necesidades asignables"
      },
      {
        href: "/admin/plantillas",
        label: "Plantillas",
        description: "Items base por cargo"
      }
    ]
  },
  {
    id: "rrhh",
    label: "RRHH",
    isVisible: ({ access }) => access.canViewHr,
    items: ({ access }) => [
      {
        href: "/rrhh",
        label: "Empleados",
        description: "Altas, consulta y operacion de talento humano"
      },
      {
        href: "/rrhh/procesos-ingreso",
        label: "Procesos de ingreso",
        description: "Registro de onboarding para nuevos colaboradores"
      },
      {
        href: "/rrhh/puestos-fisicos",
        label: "Puestos físicos",
        description: "Plano interactivo y asignación de espacios de trabajo"
      }
    ]
  },
  {
    id: "area-operator",
    label: "Operador de Área",
    isVisible: ({ access }) => access.canViewAreaOperator,
    items: ({ access }) => [
      {
        href: "/area-operator",
        label: "Dashboard",
        description: "Resumen y accesos rapidos del operador"
      },
      {
        href: "/area-operator/empleados",
        label: "Empleados",
        description: "Gestion de empleados de tu area"
      },
      {
        href: "/area-operator/solicitudes",
        label: "Solicitudes",
        description: "Ver solicitudes de tu area"
      },
      {
        href: "/area-operator/activos",
        label: "Activo",
        description: "Gestión de activos del área"
      },
      ...(access.canViewSgPuestos
        ? [
            {
              href: "/area-operator/puestos-fisicos",
              label: "Puestos físicos",
              description: "Plano interactivo y asignación de espacios"
            }
          ]
        : [])
    ]
  },
  {
    id: "jefe-area",
    label: "Jefe de Área",
    isVisible: ({ access }) => access.canViewJefeArea,
    items: () => [
      {
        href: "/jefe-area",
        label: "Inicio",
        description: "Resumen del equipo y procesos"
      },
      {
        href: "/jefe-area/equipo",
        label: "Equipo",
        description: "Colaboradores a cargo"
      },
      {
        href: "/jefe-area/onboarding",
        label: "Onboarding",
        description: "Seguimiento y especificaciones tecnicas"
      },
      {
        href: "/jefe-area/plantillas",
        label: "Plantillas e items",
        description: "Configuracion reusable por cargo"
      }
    ]
  }
];

function getActiveModuleId(pathname?: string) {
  if (!pathname) return null;
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/rrhh")) return "rrhh";
  if (pathname.startsWith("/area-operator")) return "area-operator";
  if (pathname.startsWith("/jefe-area")) return "jefe-area";
  return null;
}

export function buildTopNavMenus({
  access,
  hasUser,
  pathname,
  loading,
  onRefresh
}: {
  access: MenuContext["access"];
  hasUser: boolean;
  pathname?: string;
  loading?: boolean;
  onRefresh?: () => void;
}): NavMenu[] {
  if (!hasUser) return [];

  const context: MenuContext = {
    access,
    hasUser,
    pathname,
    loading,
    onRefresh
  };

  const activeModuleId = getActiveModuleId(pathname);

  return [
    ...PRIMARY_MENU_DEFINITIONS.filter(
      (menu) =>
        menu.isVisible(context) &&
        (!activeModuleId || menu.id === activeModuleId)
    ).map((menu) => ({
      id: menu.id,
      label: menu.label,
      items: menu.items(context)
    })),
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
