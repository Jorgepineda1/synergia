import type { Cargo } from "@/lib/types/cargo";

export const DOCUMENT_TYPES = [
  "DNI",
  "Pasaporte",
  "Carnet de Extranjería",
  "Cédula de Ciudadanía",
  "Cédula de Extranjería",
  "Número Único de Identificación Personal"
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const DOCUMENT_TYPE_OPTIONS: Array<{
  value: DocumentType;
  label: string;
}> = [
  { value: "DNI", label: "DNI" },
  { value: "Pasaporte", label: "Pasaporte" },
  { value: "Carnet de Extranjería", label: "Carnet de Extranjería" },
  { value: "Cédula de Ciudadanía", label: "Cédula de Ciudadanía" },
  { value: "Cédula de Extranjería", label: "Cédula de Extranjería" },
  {
    value: "Número Único de Identificación Personal",
    label: "Número Único de Identificación Personal"
  }
];

export type EmployeeLeader = {
  id: number;
  nombre: string;
  email: string;
};

export type Employee = {
  id: number;
  nombre: string;
  tipo_documento: DocumentType;
  numero_documento: string;
  email: string;
  cargo: Cargo;
  jefe: EmployeeLeader | null;
  state?: boolean;
};

export type EmployeePayload = {
  nombre: string;
  tipo_documento: DocumentType;
  numero_documento: string;
  email: string;
  cargo_id: number;
  jefe_id?: number | null;
};

export type EmployeeUpdatePayload = Partial<EmployeePayload> & {
  state?: boolean;
};
