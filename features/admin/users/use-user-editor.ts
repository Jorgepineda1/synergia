"use client";

import type { FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";

import type { UserRead } from "@/lib/types/user";
import type { UpdateUserPayload, UserEditorState } from "@/features/admin/users/types";

const defaultEditorState: UserEditorState = {
  fullName: "",
  email: "",
  roleId: null
};

export function useUserEditor(
  users: UserRead[],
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
      roleId: user.role?.id ?? null
    });
    setError(null);
    setNotice(null);
  }, []);

  const submit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (!selectedUser) return;

      setUpdating(true);
      setError(null);
      setNotice(null);

      try {
        await onUpdateUser(selectedUser.id, {
          full_name: form.fullName.trim(),
          email: form.email.trim(),
          role_id: form.roleId
        });
        setNotice(`Usuario ${selectedUser.username} actualizado.`);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No se pudo actualizar el usuario."
        );
      } finally {
        setUpdating(false);
      }
    },
    [form.email, form.fullName, form.roleId, onUpdateUser, selectedUser]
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
