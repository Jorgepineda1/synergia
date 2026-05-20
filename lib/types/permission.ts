export type Permission = {
  id: number;
  name: string;
  description: string;
  state: boolean;
};

export const REAL_PERMISSION_CATALOG = [
  { id: 1, name: "roles.create", description: "Crear roles" },
  { id: 2, name: "roles.read", description: "Leer roles" },
  { id: 3, name: "roles.update", description: "Actualizar roles" },
  { id: 4, name: "roles.delete", description: "Eliminar roles" },
  { id: 5, name: "permissions.create", description: "Crear permisos" },
  { id: 6, name: "permissions.read", description: "Leer permisos" },
  { id: 7, name: "permissions.update", description: "Actualizar permisos" },
  { id: 8, name: "permissions.delete", description: "Eliminar permisos" },
  { id: 9, name: "users.create", description: "Crear usuarios" },
  { id: 10, name: "users.read", description: "Leer datos de usuarios no sensibles" },
  { id: 11, name: "users.update", description: "Actualizar datos de usuario" },
  { id: 12, name: "users.delete", description: "Eliminar usuarios" },
  { id: 13, name: "gerencias.create", description: "Crear gerencias" },
  { id: 14, name: "gerencias.read", description: "Leer gerencias" },
  { id: 15, name: "gerencias.update", description: "Actualizar gerencias" },
  { id: 16, name: "gerencias.delete", description: "Eliminar gerencias" },
  { id: 17, name: "areas.create", description: "Crear areas" },
  { id: 18, name: "areas.read", description: "Leer areas" },
  { id: 19, name: "areas.update", description: "Actualizar areas" },
  { id: 20, name: "areas.delete", description: "Eliminar areas" },
  { id: 21, name: "cargos.create", description: "Crear cargos" },
  { id: 22, name: "cargos.read", description: "Leer cargos" },
  { id: 23, name: "cargos.update", description: "Actualizar cargos" },
  { id: 24, name: "cargos.delete", description: "Eliminar cargos" },
  { id: 25, name: "empleados.create", description: "Crear empleados" },
  { id: 26, name: "empleados.read", description: "Leer empleados" },
  { id: 27, name: "empleados.update", description: "Actualizar empleados" },
  { id: 28, name: "empleados.delete", description: "Eliminar empleados" },
  { id: 29, name: "procesos.create", description: "Crear proceso de onboarding" },
  { id: 30, name: "procesos.read", description: "Leer un proceso de onboarding" },
  { id: 31, name: "procesos.update", description: "Actualizar un proceso de onboarding" },
  { id: 32, name: "procesos.delete", description: "Eliminar un proceso de onboarding" },
  { id: 33, name: "solicitudes.read", description: "Leer solicitudes de onboarding" },
  { id: 34, name: "solicitudes.update_state", description: "Actualizar el estado de una solicitud" },
  { id: 35, name: "solicitudes.read_area", description: "Leer solicitudes de un area especifica" },
  { id: 36, name: "reports.read", description: "Leer estadisticas de los procesos" },
  { id: 37, name: "puestos.assign", description: "Asignacion de puestos de trabajo" },
  { id: 38, name: "puestos.read", description: "Ver puestos de trabajo" },
  { id: 39, name: "procesos.cancel", description: "Cancelar un proceso de onboarding" },
  { id: 40, name: "procesos.historial", description: "Consultar historial de procesos" },
  { id: 41, name: "plantillas.create", description: "Crear plantillas onboarding" },
  { id: 42, name: "plantillas.read", description: "Leer plantillas onboarding" },
  { id: 43, name: "plantillas.update", description: "Actualizar plantillas onboarding" },
  { id: 44, name: "plantillas.delete", description: "Eliminar plantillas onboarding" },
  { id: 45, name: "notifications.send", description: "Envio de notificaciones" },
  { id: 46, name: "notifications.read_logs", description: "Leer reportes de notificaciones" }
] as const;

const REAL_PERMISSION_NAMES = new Set<string>(
  REAL_PERMISSION_CATALOG.map((permission) => permission.name)
);

export function isRealPermissionName(permissionName: string) {
  return REAL_PERMISSION_NAMES.has(permissionName);
}

type PermissionLike = Omit<Permission, "description"> & {
  description?: string | null;
};

export function normalizePermission(permission: PermissionLike): Permission {
  return {
    ...permission,
    description: permission.description ?? ""
  };
}
