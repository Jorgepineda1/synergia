import type { Dispatch, FormEvent, SetStateAction } from "react";

import type { Cargo } from "@/lib/types/cargo";
import type { Employee } from "@/lib/types/employee";
import type { Gerencia } from "@/lib/types/user";
import type { EmployeeFormState } from "@/features/rrhh/module/types";

export type EmployeesPanelProps = {
  employees: Employee[];
  gerencias: Gerencia[];
  cargos: Cargo[];
  availableCargos: Cargo[];
  managerOptions: Employee[];
  canCreateEmployees: boolean;
  canUpdateEmployees: boolean;
  canDeleteEmployees: boolean;
  loading: boolean;
  dataLoading: boolean;
  employeeForm: EmployeeFormState;
  setEmployeeForm: Dispatch<SetStateAction<EmployeeFormState>>;
  onCreateEmployee: (event: FormEvent<HTMLFormElement>) => void;
  onUpdateEmployee: (
    employeeId: number,
    event: FormEvent<HTMLFormElement>
  ) => void | Promise<void>;
  onDeactivateEmployee: (employee: Employee) => void | Promise<void>;
  onSelectGerencia: (gerenciaName: string) => void;
};
