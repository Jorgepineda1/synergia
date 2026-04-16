"use client";

import Link from "next/link";

import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { useHrModuleContext } from "@/features/rrhh/hr-module-provider";
import { defaultOnboardingProcessFormState } from "@/features/rrhh/module/constants";
import { DOCUMENT_TYPE_OPTIONS } from "@/lib/types/employee";

export function OnboardingProcessCreateView() {
  const {
    areas,
    employees,
    availableOnboardingFormCargos,
    canCreateProcesses,
    dataLoading,
    loading,
    onboardingProcessForm,
    lastCreatedOnboardingProcess,
    setOnboardingProcessForm,
    handleCreateOnboardingProcess,
    selectOnboardingProcessArea
  } = useHrModuleContext();

  return (
    <section className="grid gap-6">
      <Panel
        title="Registrar nuevo proceso de ingreso"
        right={
          <Link
            href="/rrhh"
            className="inline-flex items-center gap-2 rounded-2xl border border-black/10 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-primary/20 hover:bg-brand-primary/[0.04]"
          >
            <span className="material-symbols-rounded text-[20px]">arrow_back</span>
            Volver a empleados
          </Link>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.9fr)]">
          <form onSubmit={handleCreateOnboardingProcess} className="grid gap-5">
            <div className="grid gap-2 rounded-3xl border border-brand-primary/10 bg-brand-primary/[0.035] p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary/10 text-brand-primary">
                  <span className="material-symbols-rounded text-[24px]">
                    assignment_ind
                  </span>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-semibold text-ink">Datos del empleado</h3>
                  <p className="text-sm text-brand-gray">
                    Registra la informacion basica para iniciar el flujo de onboarding.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <Field
                  label="Nombre completo"
                  value={onboardingProcessForm.nombre}
                  onChange={(value) =>
                    setOnboardingProcessForm((previous) => ({
                      ...previous,
                      nombre: value
                    }))
                  }
                />
                <Field
                  label="Correo corporativo"
                  type="email"
                  required={false}
                  value={onboardingProcessForm.email}
                  onChange={(value) =>
                    setOnboardingProcessForm((previous) => ({
                      ...previous,
                      email: value
                    }))
                  }
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-black/70">Tipo de documento</span>
                  <select
                    className="surface-input h-[52px] w-full rounded-2xl border px-4 text-sm outline-none transition focus:border-brand-primary"
                    value={onboardingProcessForm.tipoDocumento}
                    onChange={(event) =>
                      setOnboardingProcessForm((previous) => ({
                        ...previous,
                        tipoDocumento:
                          event.target.value as (typeof DOCUMENT_TYPE_OPTIONS)[number]["value"]
                      }))
                    }
                  >
                    {DOCUMENT_TYPE_OPTIONS.map((documentType) => (
                      <option key={documentType.value} value={documentType.value}>
                        {documentType.label}
                      </option>
                    ))}
                  </select>
                </label>

                <Field
                  label="Numero de documento"
                  value={onboardingProcessForm.numeroDocumento}
                  onChange={(value) =>
                    setOnboardingProcessForm((previous) => ({
                      ...previous,
                      numeroDocumento: value
                    }))
                  }
                />
              </div>
            </div>

            <div className="grid gap-2 rounded-3xl border border-brand-accent/15 bg-white/70 p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-accent/10 text-brand-accent">
                  <span className="material-symbols-rounded text-[24px]">apartment</span>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-lg font-semibold text-ink">
                    Asignacion organizacional
                  </h3>
                  <p className="text-sm text-brand-gray">
                    El cargo depende del area seleccionada y el jefe inmediato es opcional.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-black/70">Area</span>
                  <select
                    className="surface-input h-[52px] w-full rounded-2xl border px-4 text-sm outline-none transition focus:border-brand-primary"
                    value={onboardingProcessForm.areaId}
                    onChange={(event) => selectOnboardingProcessArea(event.target.value)}
                    required
                  >
                    <option value="">Selecciona un area</option>
                    {areas.map((area) => (
                      <option key={`onboarding-area-${area.id}`} value={area.id}>
                        {area.name} · {area.gerencia.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-black/70">Cargo</span>
                  <select
                    className="surface-input h-[52px] w-full rounded-2xl border px-4 text-sm outline-none transition focus:border-brand-primary"
                    value={onboardingProcessForm.cargoId}
                    onChange={(event) =>
                      setOnboardingProcessForm((previous) => ({
                        ...previous,
                        cargoId: event.target.value
                      }))
                    }
                    required
                    disabled={!onboardingProcessForm.areaId}
                  >
                    <option value="">
                      {onboardingProcessForm.areaId
                        ? "Selecciona un cargo"
                        : "Primero selecciona un area"}
                    </option>
                    {availableOnboardingFormCargos.map((cargo) => (
                      <option key={`onboarding-cargo-${cargo.id}`} value={cargo.id}>
                        {cargo.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium text-black/70">Jefe inmediato</span>
                  <select
                    className="surface-input h-[52px] w-full rounded-2xl border px-4 text-sm outline-none transition focus:border-brand-primary"
                    value={onboardingProcessForm.jefeId}
                    onChange={(event) =>
                      setOnboardingProcessForm((previous) => ({
                        ...previous,
                        jefeId: event.target.value
                      }))
                    }
                  >
                    <option value="">Sin asignar por ahora</option>
                    {employees.map((employee) => (
                      <option key={`onboarding-manager-${employee.id}`} value={employee.id}>
                        {employee.nombre} · {employee.cargo.name}
                      </option>
                    ))}
                  </select>
                </label>

                <Field
                  label="Fecha de ingreso"
                  type="date"
                  value={onboardingProcessForm.fechaIngreso}
                  onChange={(value) =>
                    setOnboardingProcessForm((previous) => ({
                      ...previous,
                      fechaIngreso: value
                    }))
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  setOnboardingProcessForm(defaultOnboardingProcessFormState)
                }
                className="rounded-2xl border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand-primary/20 hover:bg-brand-primary/[0.04]"
              >
                Limpiar formulario
              </button>
              <button
                type="submit"
                disabled={loading || dataLoading || !canCreateProcesses}
                className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:opacity-60"
              >
                Registrar proceso
              </button>
            </div>
          </form>

          <div className="grid gap-4">
            <div className="rounded-3xl border border-black/5 bg-sand/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
                Reglas aplicadas
              </p>
              <ul className="mt-3 grid gap-3 text-sm text-brand-gray">
                <li>El codigo del proceso se genera automaticamente al guardar.</li>
                <li>Si no informas correo, el backend crea uno temporal.</li>
                <li>Nombre, documento, area, cargo y fecha de ingreso son obligatorios.</li>
                <li>El jefe inmediato se selecciona desde la estructura registrada.</li>
              </ul>
            </div>
          </div>
        </div>

        {!canCreateProcesses ? (
          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
            Tu usuario puede consultar RRHH, pero no tiene permisos para registrar
            nuevos procesos de ingreso.
          </div>
        ) : null}
      </Panel>
    </section>
  );
}
