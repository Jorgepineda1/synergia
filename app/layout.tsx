import type { Metadata } from "next";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "LabSoft",
  description: "Sistema LabSoft",
};

function isAuthPage(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body style={{ display: "flex", flexDirection: "column", minHeight: "100vh", margin: 0, padding: 0 }}>
        <main style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "20px" }}>
          <AuthSessionProvider>
            {children}
          </AuthSessionProvider>
        </main>
        <footer style={{
          backgroundColor: "#f0f0f0",
          borderTop: "1px solid #ddd",
          padding: "30px",
          textAlign: "center",
          color: "#666",
          fontSize: "14px"
        }}>
          <div>
            <strong>LabSoft</strong> - Sistema de Onboarding
          </div>
          <div style={{ marginTop: "10px", fontSize: "12px" }}>
            Juntos hacemos crecer tu futuro.
          </div>
        </footer>
      </body>
    </html>
  );
}
