"use client";

import Link from "next/link";

import { useRegisterForm } from "@/features/auth/register/use-register-form";

export function RegisterFormCard() {
  const { error, form, handleRegister, loading, notice, setForm } = useRegisterForm();

  return (
    <div className="rounded-[2rem] border border-black/5 bg-white p-6 lg:p-8">
      <form onSubmit={handleRegister} className="grid gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
            Nuevo acceso
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Datos del usuario
          </h2>
          <p className="mt-2 text-sm text-brand-gray">
            Recibirás un correo con un enlace para verificar tu cuenta. Debes confirmarlo antes de
            iniciar sesión.
          </p>
        </div>

        {error ? (
          <div className="rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        ) : null}
        {notice ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        ) : null}

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Usuario</span>
          <input
            type="text"
            value={form.username}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, username: event.target.value }))
            }
            className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
            required
          />
        </label>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Correo</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, email: event.target.value }))
            }
            className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
            required
          />
        </label>

        <label className="grid gap-1.5 text-sm">
          <span className="font-medium text-black/70">Nombre completo</span>
          <input
            type="text"
            value={form.fullName}
            onChange={(event) =>
              setForm((previous) => ({ ...previous, fullName: event.target.value }))
            }
            className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Contrasena</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, password: event.target.value }))
              }
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Confirmar contrasena</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  confirmPassword: event.target.value
                }))
              }
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
              required
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent px-4 py-3 text-base font-semibold text-white shadow-[0_18px_40px_-24px_rgba(20,68,108,0.95)] transition hover:from-[#123f63] hover:to-[#1a8a50] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creando cuenta..." : "Crear usuario"}
        </button>

        <p className="text-center text-sm text-brand-gray">
          Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-brand-primary">
            Inicia sesion aqui
          </Link>
        </p>
      </form>
    </div>
  );
}
