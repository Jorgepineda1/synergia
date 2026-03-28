"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

import { MessageBanner } from "@/components/ui/message-banner";
import { Panel } from "@/components/ui/panel";
import { getDefaultAuthenticatedPath } from "@/lib/auth/session-routing";
import { buildBasicHeader } from "@/lib/http";
import { updateUser } from "@/lib/services/admin";
import { useAuthSessionContext } from "@/providers/auth-session-provider";
import { useFeedback } from "@/providers/feedback-provider";

type ProfileFormState = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

function getInitials(fullName: string | null | undefined, username: string) {
  const source = fullName?.trim() || username;
  const initials = source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || username.slice(0, 2).toUpperCase();
}

export function SelfProfileView() {
  const router = useRouter();
  const feedback = useFeedback();
  const session = useAuthSessionContext();
  const user = session.currentUser;
  const backHref = getDefaultAuthenticatedPath(session);
  const [form, setForm] = useState<ProfileFormState>({
    fullName: user?.full_name ?? "",
    email: user?.email ?? "",
    password: "",
    confirmPassword: ""
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!session.booting && !user) {
      router.replace("/login");
    }
  }, [router, session.booting, user]);

  useEffect(() => {
    if (!user) return;

    setForm((previous) => ({
      ...previous,
      fullName: user.full_name ?? "",
      email: user.email
    }));
  }, [user]);

  const initials = useMemo(
    () => (user ? getInitials(user.full_name, user.username) : ""),
    [user]
  );

  const details = useMemo(() => {
    if (!user) return [];

    return [
      { label: "Usuario", value: user.username },
      { label: "Rol", value: user.role?.name ?? "Sin rol" },
      { label: "Cargo", value: user.cargo?.name ?? "Sin cargo" },
      { label: "Area", value: user.cargo?.area.name ?? "Sin area" },
      { label: "Gerencia", value: user.cargo?.area.gerencia.name ?? "Sin gerencia" }
    ];
  }, [user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || !session.authHeader) return;

    const trimmedFullName = form.fullName.trim();
    const trimmedEmail = form.email.trim();
    const nextPassword = form.password.trim();

    setError(null);
    setNotice(null);

    if (!trimmedFullName || !trimmedEmail) {
      setError("Completa tu nombre y correo antes de guardar.");
      return;
    }

    if (nextPassword && nextPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (nextPassword && nextPassword !== form.confirmPassword) {
      setError("La confirmacion de contraseña no coincide.");
      return;
    }

    setSaving(true);

    try {
      await feedback.withLoading(
        {
          title: "Guardando perfil",
          description: "Estamos actualizando tu informacion personal."
        },
        () =>
          updateUser(session.authHeader!, user.id, {
            full_name: trimmedFullName,
            email: trimmedEmail,
            ...(nextPassword ? { password: nextPassword } : {})
          })
      );

      if (nextPassword) {
        session.replaceAuthHeader(buildBasicHeader(user.username, nextPassword));
      }

      await feedback.withLoading(
        {
          title: "Actualizando sesion",
          description: "Estamos sincronizando tus datos y permisos."
        },
        async () => {
          await session.refreshSession();
        }
      );
      setForm((previous) => ({
        ...previous,
        password: "",
        confirmPassword: ""
      }));
      setNotice("Tu perfil se actualizo correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar tu perfil."
      );
    } finally {
      setSaving(false);
    }
  }

  if (session.booting || !user) {
    return (
      <section className="rounded-3xl border border-brand-primary/15 bg-white/90 p-8 shadow-[0_20px_80px_-40px_rgba(20,68,108,0.55)] backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-primary">
          Mi perfil
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando informacion personal...
        </h1>
      </section>
    );
  }

  return (
    <section className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
      <Panel title="Resumen de cuenta">
        <div className="grid gap-5">
          <div className="relative overflow-hidden rounded-[2rem] border border-brand-primary/10 bg-[linear-gradient(135deg,rgba(20,68,108,0.12),rgba(204,156,68,0.08),rgba(28,148,84,0.1))] p-6">
            <div className="absolute right-0 top-0 h-24 w-24 translate-x-5 -translate-y-5 rounded-full bg-white/40 blur-2xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-white/85 text-2xl font-semibold text-brand-primary shadow-[0_20px_45px_-30px_rgba(20,68,108,0.8)]">
                {initials}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">
                  Perfil personal
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
                  {user.full_name || user.username}
                </h1>
                <p className="mt-2 text-sm text-black/65">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {details.map((detail) => (
              <div
                key={detail.label}
                className="rounded-2xl border border-black/5 bg-sand/60 p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gray">
                  {detail.label}
                </p>
                <p className="mt-2 text-sm font-semibold text-ink">{detail.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="Editar mi perfil">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <div>
            <p className="text-sm text-brand-gray">
              Actualiza tu nombre, correo y, si lo necesitas, define una nueva
              contraseña para tu cuenta.
            </p>
          </div>

          {error ? <MessageBanner variant="error" message={error} /> : null}
          {notice ? <MessageBanner variant="success" message={notice} /> : null}

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Nombre completo</span>
              <input
                type="text"
                value={form.fullName}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    fullName: event.target.value
                  }))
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
                  setForm((previous) => ({
                    ...previous,
                    email: event.target.value
                  }))
                }
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Nueva contraseña</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    password: event.target.value
                  }))
                }
                placeholder="Deja este campo vacio si no la cambiaras"
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
                minLength={6}
              />
            </label>

            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-black/70">Confirmar contraseña</span>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    confirmPassword: event.target.value
                  }))
                }
                placeholder="Repite la nueva contraseña"
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-brand-primary"
                minLength={6}
                disabled={!form.password}
              />
            </label>
          </div>

          <div className="rounded-2xl border border-black/5 bg-sand/60 p-4 text-sm text-brand-gray">
            Si cambias tu contraseña, la sesion se actualiza con las nuevas
            credenciales al guardar.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={backHref}
              className="rounded-xl border border-black/10 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-black/5"
            >
              Volver
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-gradient-to-r from-brand-primary to-brand-accent px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_-24px_rgba(20,68,108,0.95)] transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </Panel>
    </section>
  );
}
