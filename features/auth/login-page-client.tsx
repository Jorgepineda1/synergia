"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { LoginFormCard } from "@/features/auth/login-form-card";
import { getDefaultAuthenticatedPath } from "@/lib/auth/session-routing";
import type { LoginRequest } from "@/lib/types/auth";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function LoginPageClient() {
  const router = useRouter();
  const session = useAuthSessionContext();
  const defaultAuthenticatedPath = useMemo(
    () => getDefaultAuthenticatedPath(session),
    [session.canViewAdmin]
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
      <div className="rounded-[2rem] border border-white/80 bg-white/90 px-8 py-10 shadow-[0_25px_80px_-55px_rgba(14,17,22,0.55)] backdrop-blur">
        <h1 className="text-2xl font-semibold text-ink">Cargando sesión...</h1>
      </div>
    );
  }

  return (
    <div className="grid w-full max-w-5xl gap-6 rounded-[2.25rem] border border-white/80 bg-white/90 p-6 shadow-[0_30px_100px_-60px_rgba(14,17,22,0.55)] backdrop-blur lg:grid-cols-[1fr_1fr] lg:p-8">
      <div className="flex min-h-[420px] items-center justify-center rounded-[2rem] border border-black/5 bg-white/70 p-8">
        <Image
          src="/brand/light/logo-full-w512.png"
          alt="Sinergia Financiera"
          width={320}
          height={309}
          priority
        />
      </div>
      <div className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] lg:p-8">
        <LoginFormCard
          loading={session.loading}
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          onSubmit={handleLogin}
        />
      </div>
    </div>
  );
}
