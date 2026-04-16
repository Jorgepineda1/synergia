import type {
  EmployeeFormState,
  HrSection,
  HrSectionMeta,
  OnboardingProcessFormState
} from "@/features/rrhh/module/types";
import type { Employee } from "@/lib/types/employee";

export const hrSections: HrSectionMeta[] = [
  {
    id: "employees",
    label: "Empleados",
    description: "Altas, consulta y base operativa de talento humano"
  },
  {
    id: "onboarding-processes",
    label: "Procesos de ingreso",
    description: "Registro inicial de onboarding para nuevos colaboradores"
  }
];

export const defaultEmployeeFormState: EmployeeFormState = {
  nombre: "",
  tipoDocumento: "Cédula de Ciudadanía",
  numeroDocumento: "",
  email: "",
  gerenciaName: "",
  cargoId: "",
  jefeId: ""
};

export const defaultOnboardingProcessFormState: OnboardingProcessFormState = {
  nombre: "",
  tipoDocumento: "Cédula de Ciudadanía",
  numeroDocumento: "",
  email: "",
  areaId: "",
  cargoId: "",
  jefeId: "",
  fechaIngreso: ""
};

export function createEmployeeFormStateFromEmployee(employee: Employee): EmployeeFormState {
  return {
    nombre: employee.nombre,
    tipoDocumento: employee.tipo_documento,
    numeroDocumento: employee.numero_documento,
    email: employee.email,
    gerenciaName: employee.cargo.area.gerencia.name,
    cargoId: String(employee.cargo.id),
    jefeId: employee.jefe ? String(employee.jefe.id) : ""
  };
}

export function getHrSectionById(sectionId: HrSection): HrSectionMeta {
  return hrSections.find((section) => section.id === sectionId) ?? hrSections[0];
}
