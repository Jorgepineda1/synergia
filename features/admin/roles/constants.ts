import type {
  PermissionCatalogFormValues,
  RoleCatalogFormValues,
  RoleCatalogSectionMeta
} from "@/features/admin/roles/types";

export const roleCatalogSections: RoleCatalogSectionMeta[] = [
  {
    id: "roles",
    label: "Roles",
    description: "Catalogo editable de perfiles operativos"
  },
  {
    id: "permisos",
    label: "Permisos",
    description: "Catalogo editable de capacidades del sistema"
  }
];

export const defaultRoleCatalogForm: RoleCatalogFormValues = {
  name: "",
  description: ""
};

export const defaultPermissionCatalogForm: PermissionCatalogFormValues = {
  name: "",
  description: ""
};
