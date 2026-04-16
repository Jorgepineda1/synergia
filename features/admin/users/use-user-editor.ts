"use client";

import type { FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";

import type { UpdateUserPayload } from "@/lib/services/admin";
import type { Role } from "@/lib/types/role";
import type { UserRead } from "@/lib/types/user";
import type { UserEditorState } from "@/features/admin/users/types";

const defaultEditorState: UserEditorState = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  roleId: null,
  employmentMode: "keep",
  empleadoId: "",
  gerenciaName: "",
  cargoId: "",
  tipoDocumento: "Cédula de Ciudadanía",
  numeroDocumento: "",
  jefeId: ""
};

export function useUserEditor(
  users: UserRead[],
  roles: Role[],
  onUpdateUser: (userId: number, payload: UpdateUserPayload) => Promise<void>
) {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [form, setForm] = useState<UserEditorState>(defaultEditorState);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [selectedUserId, users]
  );

  const resetEditorState = useCallback(() => {
    setSelectedUserId(null);
    setForm(defaultEditorState);
    setError(null);
    setNotice(null);
  }, []);

  const openEditor = useCallback((user: UserRead) => {
    setSelectedUserId(user.id);
    setForm({
      fullName: user.full_name ?? "",
      email: user.email,
      password: "",
      confirmPassword: "",
      roleId: user.role?.id ?? null,
      employmentMode: "keep",
      empleadoId: user.empleado_id ? String(user.empleado_id) : "",
      gerenciaName: user.cargo?.area.gerencia.name ?? "",
      cargoId: user.cargo?.id ? String(user.cargo.id) : "",
      tipoDocumento: "Cédula de Ciudadanía",
      numeroDocumento: "",
      jefeId: ""
    });
    setError(null);
    setNotice(null);
  }, []);

  const submit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!selectedUser) return;

      const selectedRole = roles.find((role) => role.id === form.roleId) ?? null;
      const isRootRole = selectedRole?.name === "ROOT";
      const trimmedEmpleadoId = form.empleadoId.trim();
      const trimmedCargoId = form.cargoId.trim();
      const trimmedTipoDocumento = form.tipoDocumento.trim();
      const trimmedNumeroDocumento = form.numeroDocumento.trim();
      const trimmedJefeId = form.jefeId.trim();
      const trimmedPassword = form.password.trim();
      const hasCurrentEmploymentLink =
        selectedUser.empleado_id !== null || selectedUser.cargo !== null;

      if (!form.email.trim()) {
        setError("El email es obligatorio.");
        return;
      }

      if (!selectedRole) {
        setError("Selecciona un rol valido.");
        return;
      }

      if (trimmedPassword && trimmedPassword.length < 6) {
        setError("La nueva contraseña debe tener al menos 6 caracteres.");
        return;
      }

      if (trimmedPassword && trimmedPassword !== form.confirmPassword) {
        setError("La confirmacion de contraseña no coincide.");
        return;
      }

      if (!isRootRole && form.employmentMode === "existing" && !trimmedEmpleadoId) {
        setError("Ingresa el ID del empleado que deseas asociar.");
        return;
      }

      if (
        !isRootRole &&
        form.employmentMode === "keep" &&
        !hasCurrentEmploymentLink
      ) {
        setError(
          "Ese usuario no tiene asociacion laboral actual. Vincula un empleado o envia datos para crearlo."
        );
        return;
      }

      if (
        !isRootRole &&
        form.employmentMode === "new" &&
        (!trimmedCargoId || !trimmedTipoDocumento || !trimmedNumeroDocumento)
      ) {
        setError(
          "Para actualizar la vinculacion laboral debes indicar cargo, tipo de documento y numero de documento."
        );
        return;
      }

      setUpdating(true);
      setError(null);
      setNotice(null);

      try {
        const payload: UpdateUserPayload = {
          full_name: form.fullName.trim(),
          email: form.email.trim(),
          role_id: form.roleId
        };

        if (trimmedPassword) {
          payload.password = trimmedPassword;
        }

        if (isRootRole) {
          payload.cargo_id = null;
          payload.empleado_id = null;
        } else if (form.employmentMode === "existing") {
          payload.empleado_id = Number(trimmedEmpleadoId);
        } else if (form.employmentMode === "new") {
          payload.empleado_id = null;
          payload.cargo_id = Number(trimmedCargoId);
          payload.tipo_documento = trimmedTipoDocumento;
          payload.numero_documento = trimmedNumeroDocumento;
          payload.jefe_id = trimmedJefeId ? Number(trimmedJefeId) : null;
        }

        await onUpdateUser(selectedUser.id, payload);
        setNotice(`Usuario ${selectedUser.username} actualizado.`);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo actualizar el usuario."
        );
      } finally {
        setUpdating(false);
      }
    },
    [
      form.cargoId,
      form.email,
      form.empleadoId,
      form.employmentMode,
      form.confirmPassword,
      form.fullName,
      form.jefeId,
      form.numeroDocumento,
      form.password,
      form.roleId,
      form.tipoDocumento,
      onUpdateUser,
      roles,
      selectedUser
    ]
  );

  return {
    form,
    updating,
    error,
    notice,
    selectedUser,
    setForm,
    openEditor,
    resetEditorState,
    submit
  };
}
