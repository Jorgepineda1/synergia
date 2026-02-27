"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { API_BASE_URL } from "@/lib/config";
import { LoginFormCard } from "@/features/auth/login-form-card";
import { LoginHero } from "@/features/auth/login-hero";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function LoginPageClient() {
  const router = useRouter();
  const session = useAuthSessionContext();
  const [loginForm, setLoginForm] = useState({
    username: "admin",
    password: "admin123"
  });

  useEffect(() => {
    if (!session.booting && session.isAuthenticated) {
      router.replace("/admin");
    }
  }, [router, session.booting, session.isAuthenticated]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await session.login(loginForm);
      router.replace("/admin");
    } catch {
      // handled by hook state
    }
  }

  return (
    <>
      {session.booting ? (
        <section className="rounded-3xl border border-brand.primary/15 bg-white/90 p-8 shadow-[0_20px_80px_-40px_rgba(86,162,164,0.55)] backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand.primary">
            Onboarding Manager
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Cargando sesion...
          </h1>
        </section>
      ) : (
        <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <LoginHero apiBaseUrl={API_BASE_URL} />
          <LoginFormCard
            loading={session.loading}
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            onSubmit={handleLogin}
          />
        </section>
      )}
    </>
  );
}
