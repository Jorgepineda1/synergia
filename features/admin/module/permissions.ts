import type { Role } from "@/lib/types/role";
import type { AdminPermission } from "@/features/admin/module/types";

export function buildDefaultPermissions(role: Role): AdminPermission[] {
  const key = role.name.toLowerCase();
  const basePermissions = [
    {
      name: "dashboard.admin.view",
      description: "Permite acceder a la vista inicial del modulo administrativo."
    },
    {
      name: "users.read",
      description: "Permite consultar el listado de usuarios."
    }
  ];

  if (key.includes("root")) {
    basePermissions.push(
      {
        name: "roles.manage",
        description: "Permite crear roles y administrar su estado."
      },
      {
        name: "permissions.manage",
        description: "Permite crear y desactivar permisos por rol."
      }
    );
  } else if (key.includes("admin")) {
    basePermissions.push({
      name: "roles.read",
      description: "Permite revisar el catalogo de roles y sus permisos."
    });
  }

  return basePermissions.map((permission, index) => ({
    id: `${role.id}-base-${index + 1}`,
    ...permission,
    state: true
  }));
}
