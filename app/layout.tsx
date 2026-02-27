import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "Onboarding Manager",
  description: "Sistema de onboarding - Sprint 1 (login, usuarios y roles)",
  icons: {
    icon: "/brand/favicon.ico",
    apple: "/brand/app_icon_180.png"
  },
  openGraph: {
    title: "Onboarding Manager",
    description: "Frontend Sprint 1 conectado al backend de onboarding",
    images: ["/brand/app_icon_512.png"]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={poppins.className}>
      <body>
        <AuthSessionProvider>
          <AppShell>{children}</AppShell>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
