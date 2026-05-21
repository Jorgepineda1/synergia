import { Suspense } from "react";

import { VerifyEmailPageClient } from "@/features/auth/verify-email-page-client";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-card rounded-[2rem] border px-8 py-10 backdrop-blur">
          <p className="text-sm text-brand-gray">Cargando verificación...</p>
        </div>
      }
    >
      <VerifyEmailPageClient />
    </Suspense>
  );
}
