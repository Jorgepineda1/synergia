import type { RoleFormState, UserFormState } from "@/features/admin/module/types";

export const defaultRoleFormState: RoleFormState = {
  name: "",
  description: ""
};

export const defaultUserFormState: UserFormState = {
  username: "",
  email: "",
  fullName: "",
  password: "",
  isActive: true,
  employmentMode: "existing",
  empleadoId: "",
  gerenciaName: "",
  roleId: null,
  cargoId: "",
  tipoDocumento: "Cédula de Ciudadanía",
  numeroDocumento: "",
  jefeId: ""
};
