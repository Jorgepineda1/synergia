"use client";

import { useState, type FormEvent } from "react";

import { resendVerification } from "@/lib/services/auth";

export function ResendVerificationForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const response = await resendVerification(email.trim());
      setNotice(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo reenviar el enlace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-3 rounded-2xl border border-black/10 bg-white/80 p-4">
      <p className="text-sm font-medium text-ink">Reenviar enlace de verificación</p>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-700">{notice}</p> : null}
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="tu@correo.com"
        className="rounded-xl border border-black/10 px-3 py-2 text-sm outline-none focus:border-brand-primary"
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-xl border border-brand-primary px-3 py-2 text-sm font-semibold text-brand-primary disabled:opacity-50"
      >
        {loading ? "Enviando..." : "Reenviar enlace"}
      </button>
    </form>
  );
}
