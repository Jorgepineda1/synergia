"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { apiFetch } from "@/lib/http";
import type { RegisterFormState } from "@/features/auth/register/types";

const defaultRegisterForm: RegisterFormState = {
  username: "",
  email: "",
  fullName: "",
  password: "",
  confirmPassword: ""
};

export function useRegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterFormState>(defaultRegisterForm);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!form.username || !form.email || !form.password || !form.confirmPassword) {
      setError("Completa todos los campos requeridos.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Las contrasenas no coinciden.");
      return;
    }

    if (form.password.length < 6) {
      setError("La contrasena debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          full_name: form.fullName || form.username,
          password: form.password
        })
      });

      setNotice("Usuario creado correctamente. Redirigiendo al login...");
      setForm(defaultRegisterForm);
      window.setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar usuario.");
    } finally {
      setLoading(false);
    }
  }

  return {
    error,
    form,
    loading,
    notice,
    setForm,
    handleRegister
  };
}
