import type { Metadata } from "next";

import { SessionFeedbackBridge } from "@/components/feedback/session-feedback-bridge";
import { AppShell } from "@/components/layout/app-shell";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import { FeedbackProvider } from "@/providers/feedback-provider";

import "./globals.css";

export const metadata: Metadata = {
  title: "Sinergia Financiera | LabSoft",
  description: "Plataforma de onboarding y gestión administrativa",
  icons: {
    icon: "/brand/favicon.ico",
    shortcut: "/brand/favicon.ico",
    apple: "/brand/app_icon_180.png"
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,500,0,0"
        />
      </head>
      <body className="h-screen overflow-hidden bg-sand text-ink">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(20,68,108,0.18),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(28,148,84,0.15),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(204,156,68,0.1),_transparent_35%),linear-gradient(180deg,_#f8fbfc_0%,_#f7f8fa_100%)]" />
        <div className="flex h-screen flex-col overflow-hidden">
          <FeedbackProvider>
            <AuthSessionProvider>
              <SessionFeedbackBridge />
              <AppShell>{children}</AppShell>
            </AuthSessionProvider>
          </FeedbackProvider>
          <footer className="shrink-0 border-t border-black/5 bg-white/60 px-6 py-4 text-center text-sm text-brand-gray backdrop-blur">
            <p className="font-semibold text-ink">Sinergia Financiera · LabSoft</p>
            <p className="mt-1 text-xs uppercase tracking-[0.24em]">
              Juntos hacemos crecer tu futuro
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
