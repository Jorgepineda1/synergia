export type Permission = {
  id: number;
  name: string;
  description: string;
  state: boolean;
};

type PermissionLike = Omit<Permission, "description"> & {
  description?: string | null;
};

export function normalizePermission(permission: PermissionLike): Permission {
  return {
    ...permission,
    description: permission.description ?? ""
  };
}
