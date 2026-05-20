import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { Employee } from "@/lib/types/employee";
import type { OnboardingProcess } from "@/lib/types/onboarding-process";
import type { Solicitud } from "@/lib/types/solicitud";
import type { Gerencia } from "@/lib/types/user";
import type { Area } from "@/lib/types/user";
import type { useAuthSessionContext } from "@/providers/auth-session-provider";

export type HrSection = "employees" | "onboarding-processes";

export type HrSectionMeta = {
  id: HrSection;
  label: string;
  description: string;
};

export type EmployeeFormState = {
  nombre: string;
  tipoDocumento: import("@/lib/types/employee").DocumentType;
  numeroDocumento: string;
  email: string;
  gerenciaName: string;
  cargoId: string;
  jefeId: string;
};

export type OnboardingProcessFormState = {
  nombre: string;
  tipoDocumento: import("@/lib/types/employee").DocumentType;
  numeroDocumento: string;
  email: string;
  areaId: string;
  cargoId: string;
  jefeId: string;
  fechaIngreso: string;
};

export type HrModuleSession = ReturnType<typeof useAuthSessionContext>;

export type HrModuleContextValue = {
  session: HrModuleSession;
  dataReady: boolean;
  loading: boolean;
  dataLoading: boolean;
  canViewHr: boolean;
  canCreateEmployees: boolean;
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  canCreateProcesses: boolean;
  employees: Employee[];
  cargos: Cargo[];
  areas: Area[];
  gerencias: Gerencia[];
  availableEmployeeFormCargos: Cargo[];
  availableOnboardingFormCargos: Cargo[];
  employeeForm: EmployeeFormState;
  onboardingProcessForm: OnboardingProcessFormState;
  lastCreatedOnboardingProcess: OnboardingProcess | null;
  lastCreatedOnboardingRequests: Solicitud[];
  setEmployeeForm: Dispatch<SetStateAction<EmployeeFormState>>;
  setOnboardingProcessForm: Dispatch<SetStateAction<OnboardingProcessFormState>>;
  handleCreateEmployee: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleUpdateEmployee: (
    employeeId: number,
    event: FormEvent<HTMLFormElement>
  ) => Promise<void>;
  handleDeactivateEmployee: (employee: Employee) => Promise<void>;
  handleCreateOnboardingProcess: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  selectEmployeeFormGerencia: (gerenciaName: string) => void;
  selectOnboardingProcessArea: (areaId: string) => void;
  activeSection: HrSection;
  sections: HrSectionMeta[];
};
