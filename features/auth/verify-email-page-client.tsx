"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { BrandLogo } from "@/components/brand/brand-logo";
import { verifyEmail } from "@/lib/services/auth";

export function VerifyEmailPageClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error"
  );
  const [message, setMessage] = useState(
    token ? "Verificando tu correo..." : "Enlace de verificación inválido."
  );

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    verifyEmail(token)
      .then((response) => {
        if (cancelled) return;
        setStatus("success");
        setMessage(response.message);
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "No se pudo verificar el correo.");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="surface-card-strong grid w-full max-w-lg gap-6 rounded-[2.25rem] border p-8 backdrop-blur">
      <div className="flex justify-center">
        <BrandLogo className="h-auto w-[min(100%,240px)]" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-ink">Verificación de correo</h1>
        <p
          className={`mt-4 text-sm ${
            status === "success"
              ? "text-emerald-700"
              : status === "error"
                ? "text-red-700"
                : "text-brand-gray"
          }`}
        >
          {message}
        </p>
        {status === "success" ? (
          <Link
            href="/login"
            className="mt-6 inline-block rounded-2xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white"
          >
            Ir a iniciar sesión
          </Link>
        ) : (
          <div className="mt-6 flex flex-col gap-2 text-sm">
            <Link href="/login" className="font-semibold text-brand-primary">
              Volver al login
            </Link>
            <Link href="/register" className="text-brand-gray hover:text-brand-primary">
              Crear otra cuenta
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
