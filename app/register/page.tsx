"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { apiFetch } from "@/lib/http";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!username || !email || !password || !confirmPassword) {
      setError("Completa todos los campos requeridos.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/v1/auth/register", {
        method: "POST",
        body: JSON.stringify({
          username,
          email,
          full_name: fullName || username,
          password
        })
      });
      setNotice("Usuario creado correctamente. Redirigiendo al login...");
      window.setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al registrar usuario.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid w-full max-w-5xl gap-6 rounded-[2.25rem] border border-white/80 bg-white/90 p-6 shadow-[0_30px_100px_-60px_rgba(14,17,22,0.55)] backdrop-blur lg:grid-cols-[0.92fr_1.08fr] lg:p-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(145deg,_rgba(136,202,229,0.18),_rgba(86,162,164,0.18)_45%,_rgba(245,241,232,0.95))] p-8">
        <div className="relative flex h-full flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand.primary">
              Registro
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">
              Crear cuenta
            </h1>
            <p className="mt-4 text-sm leading-6 text-brand.gray">
              El frontend ya tiene flujo de registro implementado hacia
              <code className="mx-1 rounded bg-white/70 px-1.5 py-0.5 text-xs">
                /api/v1/auth/register
              </code>
              pero no pude validar el backend desde este workspace.
            </p>
          </div>

          <div className="flex items-center justify-center rounded-[1.75rem] border border-white/60 bg-white/70 p-8 shadow-inner">
            <Image
              src="/brand/logo_dark.svg"
              alt="LabSoft"
              width={220}
              height={88}
              priority
            />
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] border border-black/5 bg-white p-6 lg:p-8">
        <form onSubmit={handleRegister} className="grid gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand.primary">
              Nuevo acceso
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              Datos del usuario
            </h2>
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
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand.primary"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Correo</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand.primary"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-black/70">Nombre completo</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand.primary"
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Contraseña</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand.primary"
                required
              />
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Confirmar contraseña</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand.primary"
                required
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-gradient-to-r from-brand.primary to-brand.accent px-4 py-3 text-base font-semibold text-white shadow-[0_18px_40px_-24px_rgba(86,162,164,0.95)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creando cuenta..." : "Crear usuario"}
          </button>

          <p className="text-center text-sm text-brand.gray">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-semibold text-brand.primary">
              Inicia sesión aquí
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
