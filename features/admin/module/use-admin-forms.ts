"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";

import {
  defaultRoleFormState,
  defaultUserFormState
} from "@/features/admin/module/constants";
import type {
  AdminModuleSession,
  RoleFormState,
  UserFormState
} from "@/features/admin/module/types";
import { useFeedback } from "@/providers/feedback-provider";

type UseAdminFormsParams = {
  session: AdminModuleSession;
  createRole: (
    authHeader: string,
    payload: { name: string; description: string | null }
  ) => Promise<{ name: string }>;
  createUser: (
    authHeader: string,
    payload: {
      username: string;
      email: string;
      full_name: string;
      password: string;
      is_active: boolean;
      role_id: number;
      cargo_id: number;
    }
  ) => Promise<{ username: string }>;
};

type UseAdminFormsResult = {
  roleForm: RoleFormState;
  setRoleForm: Dispatch<SetStateAction<RoleFormState>>;
  userForm: UserFormState;
  setUserForm: Dispatch<SetStateAction<UserFormState>>;
  handleCreateRole: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  handleCreateUser: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  selectRole: (roleId: number) => void;
  selectUserFormGerencia: (gerenciaName: string) => void;
};

export function useAdminForms({
  session,
  createRole,
  createUser
}: UseAdminFormsParams): UseAdminFormsResult {
  const feedback = useFeedback();
  const [roleForm, setRoleForm] = useState(defaultRoleFormState);
  const [userForm, setUserForm] = useState(defaultUserFormState);

  async function handleCreateRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader || !session.isRoot) return;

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
    if (!session.authHeader || !session.isRoot || !userForm.roleId) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await feedback.withLoading(
        {
          title: "Creando usuario",
          description: "Estamos guardando el usuario y vinculando su rol y cargo."
        },
        () =>
          createUser(session.authHeader!, {
            username: userForm.username,
            email: userForm.email,
            full_name: userForm.fullName,
            password: userForm.password,
            is_active: userForm.isActive,
            role_id: Number(userForm.roleId),
            cargo_id: Number(userForm.cargoId)
          })
      );

      setUserForm(defaultUserFormState);
      session.setNotice(`Usuario ${created.username} creado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario"
      );
    }
  }

  function selectRole(roleId: number) {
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
