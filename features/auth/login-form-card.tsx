"use client";

import type { FormEvent } from "react";

import { Field } from "@/components/ui/field";

export function LoginFormCard({
  loading,
  loginForm,
  setLoginForm,
  onSubmit
}: {
  loading: boolean;
  loginForm: { username: string; password: string };
  setLoginForm: React.Dispatch<
    React.SetStateAction<{ username: string; password: string }>
  >;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-brand.primary/15 bg-white/95 p-7 shadow-[0_30px_90px_-60px_rgba(14,17,22,0.55)]"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand.gray">
          Acceso seguro
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          Iniciar sesion
        </h2>
        <p className="mt-2 text-sm text-black/65">
          Usa credenciales del backend. Demo por defecto:{" "}
          <span className="font-semibold text-brand.primary">admin/admin123</span>
        </p>
      </div>

      <div className="grid gap-4">
        <Field
          label="Usuario"
          value={loginForm.username}
          onChange={(value) =>
            setLoginForm((prev) => ({ ...prev, username: value }))
          }
        />
        <Field
          label="Contrasena"
          type="password"
          value={loginForm.password}
          onChange={(value) =>
            setLoginForm((prev) => ({ ...prev, password: value }))
          }
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 w-full rounded-lg border-black"
      >
        {loading ? "Validando acceso..." : "Entrar al panel"}
      </button>
    </form>
  );
}
