"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useState } from "react";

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
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
          Acceso seguro
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Iniciar sesión</h1>
        <p className="mt-2 text-sm text-brand-gray">
          Ingresa con tus credenciales corporativas para continuar.
        </p>
      </div>

      <label className="grid gap-1.5 text-sm">
        <span className="font-medium text-black/70">Usuario</span>
        <input
          type="text"
          placeholder="Tu usuario"
          value={loginForm.username}
          onChange={(e) =>
            setLoginForm((prev) => ({ ...prev, username: e.target.value }))
          }
          className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
        />
      </label>

      <label className="grid gap-1.5 text-sm">
        <span className="font-medium text-black/70">Contraseña</span>
        <span className="relative block">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Tu contraseña"
            value={loginForm.password}
            onChange={(e) =>
              setLoginForm((prev) => ({ ...prev, password: e.target.value }))
            }
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 pr-12 outline-none transition focus:border-brand-primary"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-brand-gray transition hover:bg-brand-primary/8 hover:text-brand-primary"
          >
            <span className="material-symbols-rounded text-[22px]">
              {showPassword ? "visibility_off" : "visibility"}
            </span>
          </button>
        </span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-3 text-base font-semibold text-white shadow-[0_18px_40px_-24px_rgba(20,68,108,0.95)] transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Ingresando..." : "Ingresar"}
      </button>

      <p className="text-center text-sm text-brand-gray">
        ¿No tienes cuenta?{" "}
        <Link href="/register" className="font-semibold text-brand-primary">
          Regístrate aquí
        </Link>
      </p>
    </form>
  );
}
