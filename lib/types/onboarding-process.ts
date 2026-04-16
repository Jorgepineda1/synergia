import type { Cargo } from "@/lib/types/cargo";
import type { DocumentType, EmployeeLeader } from "@/lib/types/employee";
import type { Area } from "@/lib/types/user";

export type OnboardingEmployeeSummary = {
  id: number;
  nombre: string;
  tipo_documento: DocumentType;
  numero_documento: string;
  email: string;
  cargo: Cargo;
  jefe: EmployeeLeader | null;
};

export type OnboardingProcess = {
  id: number;
  codigo_proceso: string;
  fecha_ingreso: string;
  fecha_creacion: string;
  estado: string;
  fecha_cierre: string | null;
  empleado: OnboardingEmployeeSummary;
};

export type CreateOnboardingProcessPayload = {
  nombre: string;
  tipo_documento?: DocumentType;
  numero_documento: string;
  email?: string;
  cargo_id: number;
  area_id: number;
  jefe_id?: number;
  fecha_ingreso: string;
};

export type OnboardingAreaOption = Area;
