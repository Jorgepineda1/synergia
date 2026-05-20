"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";

import {
  defaultRoleFormState,
  defaultUserFormState
} from "@/features/admin/module/constants";
import type { CreateUserPayload } from "@/lib/services/admin";
import type { Role } from "@/lib/types/role";
import type {
  AdminModuleSession,
  RoleFormState,
  UserFormState
} from "@/features/admin/module/types";
import { useFeedback } from "@/providers/feedback-provider";

type UseAdminFormsParams = {
  session: AdminModuleSession;
  roles: Role[];
  createRole: (
    authHeader: string,
    payload: { name: string; description: string | null }
  ) => Promise<{ name: string }>;
  createUser: (authHeader: string, payload: CreateUserPayload) => Promise<{
    username: string;
  }>;
};

type UseAdminFormsResult = {
  roleForm: RoleFormState;
  setRoleForm: Dispatch<SetStateAction<RoleFormState>>;
  userForm: UserFormState;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  handleCreateRole: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleCreateUser: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  selectRole: (roleId: number | null) => void;
  selectUserFormGerencia: (gerenciaName: string) => void;
};

export function useAdminForms({
  session,
  roles,
  createRole,
  createUser
}: UseAdminFormsParams): UseAdminFormsResult {
  const feedback = useFeedback();
  const [roleForm, setRoleForm] = useState(defaultRoleFormState);
  const [userForm, setUserForm] = useState(defaultUserFormState);

  async function handleCreateRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.canCreateRoles) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await feedback.withLoading(
        {
          title: "Creando rol",
          description: "Estamos registrando el rol y preparando su configuracion."
        },
        () =>
          createRole(session.authHeader!, {
            name: roleForm.name,
            description: roleForm.description || null
          })
      );
      setRoleForm(defaultRoleFormState);
      session.setNotice(`Rol ${created.name} creado.`);
    } catch (err) {
      session.setError(err instanceof Error ? err.message : "No se pudo crear el rol");
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.canCreateUsers || !userForm.roleId) return;

    const selectedRole = roles.find((role) => role.id === userForm.roleId) ?? null;
    const isRootRole = selectedRole?.name === "ROOT";
    const trimmedEmpleadoId = userForm.empleadoId.trim();
    const trimmedTipoDocumento = userForm.tipoDocumento.trim();
    const trimmedNumeroDocumento = userForm.numeroDocumento.trim();
    const trimmedJefeId = userForm.jefeId.trim();
    const trimmedCargoId = userForm.cargoId.trim();

    session.setError(null);
    session.setNotice(null);

    if (!isRootRole) {
      if (userForm.employmentMode === "existing" && !trimmedEmpleadoId) {
        session.setError("Ingresa el ID del empleado que quieres asociar.");
        return;
      }

      if (
        userForm.employmentMode === "new" &&
        (!trimmedCargoId || !trimmedTipoDocumento || !trimmedNumeroDocumento)
      ) {
        session.setError(
          "Para crear el empleado debes indicar cargo, tipo de documento y numero de documento."
        );
        return;
      }
    }

    const payload: CreateUserPayload = {
      username: userForm.username.trim(),
      email: userForm.email.trim(),
      full_name: userForm.fullName.trim(),
      password: userForm.password,
      is_active: userForm.isActive,
      role_id: Number(userForm.roleId)
    };

    if (!isRootRole) {
      if (userForm.employmentMode === "existing") {
        payload.empleado_id = Number(trimmedEmpleadoId);
      } else {
        payload.cargo_id = Number(trimmedCargoId);
        payload.tipo_documento = trimmedTipoDocumento;
        payload.numero_documento = trimmedNumeroDocumento;

        if (trimmedJefeId) {
          payload.jefe_id = Number(trimmedJefeId);
        }
      }
    }

    try {
      const created = await feedback.withLoading(
        {
          title: "Creando usuario",
          description: "Estamos guardando el usuario y configurando su vinculacion laboral."
        },
        () => createUser(session.authHeader!, payload)
      );

      setUserForm(defaultUserFormState);
      session.setNotice(`Usuario ${created.username} creado.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "No se pudo crear el usuario";
      session.setError(
        message.includes("operador asignado") || message.includes("409")
          ? "El area ya tiene un operador asignado. Solo puede existir un OPERADOR_AREA activo por area."
          : message
      );
    }
  }

  function selectRole(roleId: number | null) {
    setUserForm((previous) => ({ ...previous, roleId }));
  }

  function selectUserFormGerencia(gerenciaName: string) {
    setUserForm((previous) => ({
      ...previous,
      gerenciaName,
      cargoId: ""
    }));
  }

  return {
    roleForm,
    setRoleForm,
    userForm,
    setUserForm,
    handleCreateRole,
    handleCreateUser,
    selectRole,
    selectUserFormGerencia
  };
}
