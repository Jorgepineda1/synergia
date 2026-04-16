import type { Metadata } from "next";

import { SessionFeedbackBridge } from "@/components/feedback/session-feedback-bridge";
import { AppShell } from "@/components/layout/app-shell";
import { themeScript } from "@/lib/theme/theme-script";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import { FeedbackProvider } from "@/providers/feedback-provider";
import { ThemeProvider } from "@/providers/theme-provider";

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
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,500,0,0"
        />
      </head>
      <body className="h-screen overflow-hidden bg-sand text-ink transition-colors">
        <div className="app-background pointer-events-none fixed inset-0 -z-10" />
        <div className="flex h-screen flex-col overflow-hidden">
          <ThemeProvider>
            <FeedbackProvider>
              <AuthSessionProvider>
                <SessionFeedbackBridge />
                <AppShell>{children}</AppShell>
              </AuthSessionProvider>
            </FeedbackProvider>
          </ThemeProvider>
          <footer className="shrink-0 border-t border-black/5 bg-white/60 px-6 py-4 text-center text-sm text-brand-gray backdrop-blur transition-colors">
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
