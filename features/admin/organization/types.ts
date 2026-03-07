export type OrgSection = "gerencias" | "areas" | "cargos";

export type OrgSectionMeta = {
  id: OrgSection;
  label: string;
  description: string;
};

export type GerenciaFormState = {
  name: string;
  description: string;
};

export type AreaFormState = {
  name: string;
  gerenciaId: string;
};

export type CargoFormState = {
  name: string;
  description: string;
  areaId: string;
};
