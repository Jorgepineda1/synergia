import type { Cargo } from "@/lib/types/cargo";
import type { Area } from "@/lib/types/user";

export const ITEM_TYPE_OPTIONS = [
  "hardware",
  "software",
  "acceso_digital",
  "uniforme",
  "dotacion",
  "puesto",
  "capacitacion",
  "documento",
  "acceso_fisico"
] as const;

export type ItemType = (typeof ITEM_TYPE_OPTIONS)[number];

export type OnboardingItem = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo_item: ItemType | string;
  requiere_serial: boolean;
  area_id: number;
  activo: boolean;
  area?: Area;
};

export type OnboardingItemPayload = {
  nombre: string;
  descripcion?: string | null;
  tipo_item: ItemType | string;
  requiere_serial: boolean;
  area_id: number;
  activo: boolean;
};

export type PlantillaItem = {
  id: number;
  item_id: number;
  sla_dias: number;
  requiere_validacion_jefe: boolean;
  item?: OnboardingItem;
};

export type PlantillaItemPayload = {
  item_id: number;
  sla_dias: number;
  requiere_validacion_jefe: boolean;
};

export type OnboardingTemplate = {
  id: number;
  cargo_id: number;
  version: number;
  vigente_desde: string;
  vigente_hasta: string | null;
  activa: boolean;
  cargo?: Cargo;
  items?: PlantillaItem[];
};

export type OnboardingTemplatePayload = {
  cargo_id: number;
  version: number;
  vigente_desde: string;
  vigente_hasta?: string | null;
  activa: boolean;
  items: PlantillaItemPayload[];
};

export function labelItemType(type: string) {
  return type.replace(/_/g, " ");
}

export function itemTypeNeedsSpecs(type: string) {
  return {
    computer: type === "hardware",
    software: type === "software" || type === "acceso_digital",
    sizes: type === "uniforme" || type === "dotacion"
  };
}
