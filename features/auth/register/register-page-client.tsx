"use client";

import Image from "next/image";

import { RegisterFormCard } from "@/features/auth/register/register-form-card";

export function RegisterPageClient() {
  return (
    <div className="grid w-full max-w-5xl gap-6 rounded-[2.25rem] border border-white/80 bg-white/90 p-6 shadow-[0_30px_100px_-60px_rgba(14,17,22,0.55)] backdrop-blur lg:grid-cols-[1fr_1fr] lg:p-8">
      <div className="flex min-h-[460px] items-center justify-center rounded-[2rem] border border-black/5 bg-white/70 p-8">
        <Image
          src="/brand/light/logo-full-w512.png"
          alt="Sinergia Financiera"
          width={320}
          height={309}
          priority
        />
      </div>
      <RegisterFormCard />
    </div>
  );
}
