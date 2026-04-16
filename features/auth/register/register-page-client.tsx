"use client";

import { BrandLogo } from "@/components/brand/brand-logo";
import { RegisterFormCard } from "@/features/auth/register/register-form-card";

export function RegisterPageClient() {
  return (
    <div className="surface-card-strong grid w-full max-w-5xl gap-6 rounded-[2.25rem] border p-6 backdrop-blur lg:grid-cols-[1fr_1fr] lg:p-8">
      <div className="surface-soft flex min-h-[460px] items-center justify-center rounded-[2rem] border p-8">
        <BrandLogo className="h-auto w-[min(100%,320px)]" />
      </div>
      <RegisterFormCard />
    </div>
  );
}
