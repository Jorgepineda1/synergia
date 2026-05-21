"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { LoginFormCard } from "@/features/auth/login-form-card";
import { ResendVerificationForm } from "@/features/auth/resend-verification-form";
import { getDefaultAuthenticatedPath } from "@/lib/auth/session-routing";
import type { LoginRequest } from "@/lib/types/auth";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function LoginPageClient() {
  const router = useRouter();
  const session = useAuthSessionContext();
  const defaultAuthenticatedPath = useMemo(
    () => getDefaultAuthenticatedPath(session),
    [
      session.canViewAdmin,
      session.canViewHr,
      session.canViewAreaOperator,
      session.isRoot
    ]
  );
  const [loginForm, setLoginForm] = useState<LoginRequest>({
    username: "",
    password: ""
  });

  useEffect(() => {
    if (!session.booting && session.isAuthenticated) {
      router.replace(defaultAuthenticatedPath);
    }
  }, [
    defaultAuthenticatedPath,
    router,
    session.booting,
    session.isAuthenticated
  ]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const nextSession = await session.login(loginForm);
      router.replace(getDefaultAuthenticatedPath(nextSession));
    } catch {
      // handled by hook state
    }
  }

  if (session.booting) {
    return (
      <div className="surface-card rounded-[2rem] border px-8 py-10 backdrop-blur">
        <h1 className="text-2xl font-semibold text-ink">Cargando sesión...</h1>
      </div>
    );
  }

  return (
    <div className="surface-card-strong grid w-full max-w-5xl gap-6 rounded-[2.25rem] border p-6 backdrop-blur lg:grid-cols-[1fr_1fr] lg:p-8">
      <div className="surface-soft flex min-h-[420px] items-center justify-center rounded-[2rem] border p-8">
        <BrandLogo className="h-auto w-[min(100%,320px)]" />
      </div>
      <div className="surface-card rounded-[2rem] border p-6 lg:p-8">
        <LoginFormCard
          loading={session.loading}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          onSubmit={handleLogin}
        />
        {session.error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {session.error}
          </div>
        ) : null}
        {session.error?.toLowerCase().includes("confirmar tu correo") ? (
          <ResendVerificationForm />
        ) : null}
      </div>
    </div>
  );
}
