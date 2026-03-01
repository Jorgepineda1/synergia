"use client";

import type { FormEvent } from "react";

export function LoginFormCard({
  loading,
  loginForm,
  setLoginForm,
  onSubmit
}: {
  loading: boolean;
  loginForm: { username: string; password: string };
  setLoginForm: React.Dispatch<
    React.SetStateAction<{ username: string; password: string }>
  >;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} style={{ maxWidth: "400px" }}>
      <h1 style={{ marginBottom: "24px", textAlign: "center" }}>Login</h1>

      <div style={{ marginBottom: "16px" }}>
        <input
          type="text"
          placeholder="Usuario"
          value={loginForm.username}
          onChange={(e) =>
            setLoginForm((prev) => ({ ...prev, username: e.target.value }))
          }
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "14px",
            boxSizing: "border-box"
          }}
        />
      </div>

      <div style={{ marginBottom: "24px" }}>
        <input
          type="password"
          placeholder="Contraseña"
          value={loginForm.password}
          onChange={(e) =>
            setLoginForm((prev) => ({ ...prev, password: e.target.value }))
          }
          style={{
            width: "100%",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "14px",
            boxSizing: "border-box"
          }}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          padding: "12px",
          backgroundColor: loading ? "#ccc" : "#1B365D",
          color: "#fff",
          border: "none",
          borderRadius: "4px",
          fontSize: "16px",
          fontWeight: "bold",
          cursor: loading ? "not-allowed" : "pointer",
          transition: "background-color 0.3s"
        }}
      >
        {loading ? "Cargando..." : "Ingresar"}
      </button>

      <p style={{ marginTop: "20px", textAlign: "center", fontSize: "14px" }}>
        ¿No tienes cuenta?{" "}
        <a href="/register" style={{ color: "#0070f3", textDecoration: "none", fontWeight: "bold" }}>
          Regístrate aquí
        </a>
      </p>
    </form>
  );
}
