"use client";

import { useMemo, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";

import { useHrData } from "@/hooks/use-hr-data";
import {
  defaultEmployeeFormState,
  defaultOnboardingProcessFormState,
  hrSections
} from "@/features/rrhh/module/constants";
import { useHrBootstrap } from "@/features/rrhh/module/use-hr-bootstrap";
import type { HrModuleContextValue } from "@/features/rrhh/module/types";
import {
  deriveGerenciasFromCargos,
  filterCargosByGerencia,
  deriveOrganizationSnapshot
} from "@/lib/organization/derived";
import type { OnboardingProcess } from "@/lib/types/onboarding-process";
import type { Solicitud } from "@/lib/types/solicitud";
import { useAuthSessionContext } from "@/providers/auth-session-provider";
import { useFeedback } from "@/providers/feedback-provider";

export function useHrModuleState(): HrModuleContextValue {
  const feedback = useFeedback();
  const pathname = usePathname();
  const session = useAuthSessionContext();
  const [employeeForm, setEmployeeForm] = useState(defaultEmployeeFormState);
  const [onboardingProcessForm, setOnboardingProcessForm] = useState(
    defaultOnboardingProcessFormState
  );
  const [lastCreatedOnboardingProcess, setLastCreatedOnboardingProcess] =
    useState<OnboardingProcess | null>(null);
  const [lastCreatedOnboardingRequests, setLastCreatedOnboardingRequests] =
    useState<Solicitud[]>([]);
  const {
    employees,
    cargos,
    areas,
    loading: dataLoading,
    load,
    createEmployee,
    createOnboardingProcess,
    updateEmployee,
    deleteEmployee,
    listOnboardingProcessRequests,
    clear
  } = useHrData();

  const { dataReady } = useHrBootstrap({
    session,
    clear,
    load,
    refreshKey: pathname
  });

  const gerencias = useMemo(() => deriveGerenciasFromCargos(cargos), [cargos]);
  const activeAreas = useMemo(
    () => deriveOrganizationSnapshot(cargos).areas.filter((area) => area.state),
    [cargos]
  );

  const availableEmployeeFormCargos = useMemo(
    () => filterCargosByGerencia(cargos, employeeForm.gerenciaName, true),
    [cargos, employeeForm.gerenciaName]
  );

  const availableOnboardingFormCargos = useMemo(
    () =>
      cargos.filter(
        (cargo) =>
          cargo.state &&
          cargo.area.state &&
          cargo.area.id === Number(onboardingProcessForm.areaId)
      ),
    [cargos, onboardingProcessForm.areaId]
  );

  async function handleCreateEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.canCreateEmployees) return;

    const trimmedNombre = employeeForm.nombre.trim();
    const trimmedNumeroDocumento = employeeForm.numeroDocumento.trim();
    const trimmedEmail = employeeForm.email.trim();
    const trimmedCargoId = employeeForm.cargoId.trim();
    const trimmedJefeId = employeeForm.jefeId.trim();

    session.setError(null);
    session.setNotice(null);

    if (!trimmedNombre || !trimmedNumeroDocumento || !trimmedEmail || !trimmedCargoId) {
      session.setError(
        "Completa nombre, documento, correo y cargo para registrar el empleado."
      );
      return;
    }

    try {
      const created = await feedback.withLoading(
        {
          title: "Creando empleado",
          description: "Estamos registrando la ficha laboral en RRHH."
        },
        () =>
          createEmployee(session.authHeader!, {
            nombre: trimmedNombre,
            tipo_documento: employeeForm.tipoDocumento,
            numero_documento: trimmedNumeroDocumento,
            email: trimmedEmail,
            cargo_id: Number(trimmedCargoId),
            ...(trimmedJefeId ? { jefe_id: Number(trimmedJefeId) } : {})
          })
      );

      setEmployeeForm(defaultEmployeeFormState);
      session.setNotice(`Empleado ${created.nombre} creado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo crear el empleado."
      );
    }
  }

  async function handleCreateOnboardingProcess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.canCreateProcesses) return;

    const trimmedNombre = onboardingProcessForm.nombre.trim();
    const trimmedNumeroDocumento = onboardingProcessForm.numeroDocumento.trim();
    const trimmedEmail = onboardingProcessForm.email.trim();
    const trimmedAreaId = onboardingProcessForm.areaId.trim();
    const trimmedCargoId = onboardingProcessForm.cargoId.trim();
    const trimmedJefeId = onboardingProcessForm.jefeId.trim();
    const trimmedFechaIngreso = onboardingProcessForm.fechaIngreso.trim();

    session.setError(null);
    session.setNotice(null);

    if (
      !trimmedNombre ||
      !trimmedNumeroDocumento ||
      !trimmedAreaId ||
      !trimmedCargoId ||
      !trimmedFechaIngreso
    ) {
      session.setError(
        "Completa nombre, documento, area, cargo y fecha de ingreso para registrar el proceso."
      );
      return;
    }

    try {
      const created = await feedback.withLoading(
        {
          title: "Registrando proceso",
          description: "Estamos creando el ingreso y el empleado asociado en RRHH."
        },
        () =>
          createOnboardingProcess(session.authHeader!, {
            nombre: trimmedNombre,
            tipo_documento: onboardingProcessForm.tipoDocumento,
            numero_documento: trimmedNumeroDocumento,
            cargo_id: Number(trimmedCargoId),
            area_id: Number(trimmedAreaId),
            fecha_ingreso: trimmedFechaIngreso,
            ...(trimmedEmail ? { email: trimmedEmail } : {}),
            ...(trimmedJefeId ? { jefe_id: Number(trimmedJefeId) } : {})
          })
      );

      const generatedRequests = await listOnboardingProcessRequests(
        session.authHeader!,
        created.id
      ).catch(() => []);
      setLastCreatedOnboardingProcess(created);
      setLastCreatedOnboardingRequests(generatedRequests);
      setOnboardingProcessForm(defaultOnboardingProcessFormState);
      session.setNotice(`Proceso ${created.codigo_proceso} registrado.`);
      feedback.showAlert({
        variant: "success",
        title: "Proceso de ingreso creado",
        description: `El sistema registro correctamente el proceso ${created.codigo_proceso} para ${created.empleado.nombre}.`
      });
    } catch (err) {
      session.setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar el proceso de ingreso."
      );
    }
  }

  async function handleUpdateEmployee(
    employeeId: number,
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    if (!session.authHeader || !session.canUpdateEmployees) return;

    const trimmedNombre = employeeForm.nombre.trim();
    const trimmedNumeroDocumento = employeeForm.numeroDocumento.trim();
    const trimmedEmail = employeeForm.email.trim();
    const trimmedCargoId = employeeForm.cargoId.trim();
    const trimmedJefeId = employeeForm.jefeId.trim();

    session.setError(null);
    session.setNotice(null);

    if (!trimmedNombre || !trimmedNumeroDocumento || !trimmedEmail || !trimmedCargoId) {
      session.setError(
        "Completa nombre, documento, correo y cargo para actualizar el empleado."
      );
      return;
    }

    try {
      const updated = await feedback.withLoading(
        {
          title: "Actualizando empleado",
          description: "Estamos guardando la informacion laboral del empleado."
        },
        () =>
          updateEmployee(session.authHeader!, employeeId, {
            nombre: trimmedNombre,
            tipo_documento: employeeForm.tipoDocumento,
            numero_documento: trimmedNumeroDocumento,
            email: trimmedEmail,
            cargo_id: Number(trimmedCargoId),
            ...(trimmedJefeId ? { jefe_id: Number(trimmedJefeId) } : { jefe_id: null })
          })
      );

      session.setNotice(`Empleado ${updated.nombre} actualizado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el empleado."
      );
      throw err;
    }
  }

  async function handleDeactivateEmployee(employee: import("@/lib/types/employee").Employee) {
    if (!session.authHeader || !session.canDeleteEmployees) return;

    const confirmed = await feedback.confirm({
      variant: "danger",
      title: "Desactivar empleado",
      description: `Se desactivara el empleado ${employee.nombre} y dejara de aparecer en la operacion diaria de RRHH.`,
      confirmLabel: "Desactivar"
    });

    if (!confirmed) return;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: "Desactivando empleado",
          description: "Estamos actualizando el estado del empleado en RRHH."
        },
        () => deleteEmployee(session.authHeader!, employee.id)
      );
      session.setNotice(`Empleado ${employee.nombre} desactivado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo desactivar el empleado."
      );
    }
  }

  function selectEmployeeFormGerencia(gerenciaName: string) {
    setEmployeeForm((previous) => ({
      ...previous,
      gerenciaName,
      cargoId: ""
    }));
  }

  function selectOnboardingProcessArea(areaId: string) {
    setOnboardingProcessForm((previous) => ({
      ...previous,
      areaId,
      cargoId: ""
    }));
  }

  const activeSection = pathname.startsWith("/rrhh/procesos-ingreso")
    ? "onboarding-processes"
    : "employees";

  return {
    session,
    dataReady,
    loading: session.loading,
    dataLoading,
    canViewHr: session.canViewHr,
    canCreateEmployees: session.canCreateEmployees,
    canUpdateEmployees: session.canUpdateEmployees,
    canDeleteEmployees: session.canDeleteEmployees,
    canCreateProcesses: session.canCreateProcesses,
    employees,
    cargos,
    areas: activeAreas.length > 0 ? activeAreas : areas.filter((area) => area.state),
    gerencias,
    availableEmployeeFormCargos,
    availableOnboardingFormCargos,
    employeeForm,
    onboardingProcessForm,
    lastCreatedOnboardingProcess,
    lastCreatedOnboardingRequests,
    setEmployeeForm,
    setOnboardingProcessForm,
    handleCreateEmployee,
    handleUpdateEmployee,
    handleDeactivateEmployee,
    handleCreateOnboardingProcess,
    selectEmployeeFormGerencia,
    selectOnboardingProcessArea,
    activeSection,
    sections: hrSections
  };
}
