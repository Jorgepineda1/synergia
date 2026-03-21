import type { PermissionCatalogFormState, RoleFormState } from "@/features/admin/module/types";

export type RoleCatalogSection = "roles" | "permisos";

export type RoleCatalogSectionMeta = {
  id: RoleCatalogSection;
  label: string;
  description: string;
};

export type RoleModalState =
  | { mode: "create" }
  | { mode: "edit"; roleId: number };

export type PermissionModalState =
  | { mode: "create" }
  | { mode: "edit"; permissionId: number };

export type RoleCatalogFormValues = RoleFormState;

export type PermissionCatalogFormValues = PermissionCatalogFormState;
