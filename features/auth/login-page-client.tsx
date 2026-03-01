"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";

import { LoginFormCard } from "@/features/auth/login-form-card";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function LoginPageClient() {
  const router = useRouter();
  const session = useAuthSessionContext();
  const [loginForm, setLoginForm] = useState({
    username: "admin",
    password: "admin123"
  });

  useEffect(() => {
    if (!session.booting && session.isAuthenticated) {
      router.replace("/admin");
    }
  }, [router, session.booting, session.isAuthenticated]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await session.login(loginForm);
      router.replace("/admin");
    } catch {
      // handled by hook state
    }
  }

  if (session.booting) {
    return (
      <div style={{ textAlign: "center", padding: "20px" }}>
        <h1>Cargando sesión...</h1>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: "900px",
      width: "100%",
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "50px",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      backgroundColor: "#fff"
    }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "50px", alignItems: "center" }}>
        {/* Logo Section */}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ width: "280px", height: "280px" }}>
            <Image
              src="/brand/sinergia-logo.svg"
              alt="Sinergia Financiera"
              width={280}
              height={280}
              priority
            />
          </div>
        </div>

        {/* Form Section */}
        <div>
          <LoginFormCard
            loading={session.loading}
            loginForm={loginForm}
            setLoginForm={setLoginForm}
            onSubmit={handleLogin}
          />
        </div>
      </div>
    </div>
  );
}
