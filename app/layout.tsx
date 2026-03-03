import type { Metadata } from "next";

import { AppShell } from "@/components/layout/app-shell";
import { AuthSessionProvider } from "@/providers/auth-session-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: "LabSoft",
  description: "Sistema LabSoft"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-sand text-ink">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(117,204,217,0.18),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(86,162,164,0.18),_transparent_28%),linear-gradient(180deg,_#f8faf9_0%,_#f5f1e8_100%)]" />
        <div className="flex min-h-screen flex-col">
          <AuthSessionProvider>
            <AppShell>{children}</AppShell>
          </AuthSessionProvider>
          <footer className="border-t border-black/5 bg-white/60 px-6 py-6 text-center text-sm text-brand.gray backdrop-blur">
            <p className="font-semibold text-ink">LabSoft · Sistema de Onboarding</p>
            <p className="mt-1 text-xs uppercase tracking-[0.24em]">
              Juntos hacemos crecer tu futuro
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
