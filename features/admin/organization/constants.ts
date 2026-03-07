import type {
  AreaFormState,
  CargoFormState,
  GerenciaFormState,
  OrgSectionMeta
} from "@/features/admin/organization/types";

export const orgSections: OrgSectionMeta[] = [
  {
    id: "gerencias",
    label: "Gerencias",
    description: "Base organizacional y agrupacion principal"
  },
  {
    id: "areas",
    label: "Areas",
    description: "Segmentacion operativa por gerencia"
  },
  {
    id: "cargos",
    label: "Cargos",
    description: "Posiciones disponibles para asignacion"
  }
];

export const defaultGerenciaForm: GerenciaFormState = {
  name: "",
  description: ""
};

export const defaultAreaForm: AreaFormState = {
  name: "",
  gerenciaId: ""
};

export const defaultCargoForm: CargoFormState = {
  name: "",
  description: "",
  areaId: ""
};
