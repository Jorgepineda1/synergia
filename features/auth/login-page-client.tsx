"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { LoginFormCard } from "@/features/auth/login-form-card";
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

  if (session.booting) {
    return (
      <div className="rounded-[2rem] border border-white/80 bg-white/90 px-8 py-10 shadow-[0_25px_80px_-55px_rgba(14,17,22,0.55)] backdrop-blur">
        <h1 className="text-2xl font-semibold text-ink">Cargando sesión...</h1>
      </div>
    );
  }

  return (
    <div className="grid w-full max-w-5xl gap-6 rounded-[2.25rem] border border-white/80 bg-white/90 p-6 shadow-[0_30px_100px_-60px_rgba(14,17,22,0.55)] backdrop-blur lg:grid-cols-[1.05fr_0.95fr] lg:p-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(145deg,_rgba(86,162,164,0.16),_rgba(136,202,229,0.18)_55%,_rgba(245,241,232,0.92))] p-8">
        <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,_rgba(108,203,201,0.35),_transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand.primary">
              Sinergia Financiera
            </p>
            <h2 className="mt-3 max-w-sm text-4xl font-semibold tracking-tight text-ink">
              Plataforma de onboarding administrativo
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-brand.gray">
              Gestiona usuarios, roles y la estructura organizacional desde una
              experiencia más clara y consistente con la identidad de la empresa.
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
