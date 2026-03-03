"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { API_BASE_URL } from "@/lib/config";
import { IntegrationStatusPanel } from "@/features/admin/integration-status-panel";
import { RolesPanel } from "@/features/admin/roles-panel";
import { SessionSummary } from "@/features/admin/session-summary";
import { UsersPanel } from "@/features/admin/users-panel";
import { useAdminData } from "@/hooks/use-admin-data";
import { useAuthSessionContext } from "@/providers/auth-session-provider";

export function AdminPageClient() {
  const router = useRouter();
  const session = useAuthSessionContext();
  const { roles, cargos, users, load, clear, createRole, createUser } = useAdminData();

  const [roleForm, setRoleForm] = useState({ name: "", description: "" });
  const [userForm, setUserForm] = useState({
    username: "",
    email: "",
    fullName: "",
    password: "",
    isActive: true,
    roleId: null as number | null,
    cargoId: ""
  });

  useEffect(() => {
    if (session.booting) return;
    if (!session.authHeader || !session.currentUser) {
      clear();
      router.replace("/login");
      return;
    }

    void load(session.authHeader, session.canViewAdmin, session.isRoot).catch((err: unknown) => {
      const message =
        err instanceof Error ? err.message : "No se pudo cargar informacion";
      session.setError(message);
    });
  }, [
    clear,
    load,
    router,
    session.authHeader,
    session.booting,
    session.canViewAdmin,
    session.currentUser,
    session.isRoot,
    session.setError
  ]);

  async function handleCreateRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await createRole(session.authHeader, {
        name: roleForm.name,
        description: roleForm.description || null
      });
      setRoleForm({ name: "", description: "" });
      session.setNotice(`Rol ${created.name} creado.`);
    } catch (err) {
      session.setError(err instanceof Error ? err.message : "No se pudo crear el rol");
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session.authHeader) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const created = await createUser(session.authHeader, {
        username: userForm.username,
        email: userForm.email,
        full_name: userForm.fullName,
        password: userForm.password,
        is_active: userForm.isActive,
        role_id: Number(userForm.roleId),
        cargo_id: Number(userForm.cargoId)
      });

      setUserForm({
        username: "",
        email: "",
        fullName: "",
        password: "",
        isActive: true,
        roleId: null,
        cargoId: ""
      });
      session.setNotice(`Usuario ${created.username} creado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo crear el usuario"
      );
    }
  }

  function selectRole(roleId: number) {
    setUserForm((prev) => ({ ...prev, roleId }));
  }

  if (session.booting || !session.currentUser) {
    return (
      <section className="rounded-3xl border border-brand.primary/15 bg-white/90 p-8 shadow-[0_20px_80px_-40px_rgba(86,162,164,0.55)] backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand.primary">
          Onboarding Manager
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Cargando panel...
        </h1>
      </section>
    );
  }

  return (
    <>
      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <SessionSummary currentUser={session.currentUser} />
        <IntegrationStatusPanel
          apiBaseUrl={API_BASE_URL}
          isRoot={session.isRoot}
          canViewAdmin={session.canViewAdmin}
        />
      </section>

      {session.canViewAdmin ? (
        <section className="grid gap-6 2xl:grid-cols-[1fr_1fr]">
          <RolesPanel
            roles={roles}
            isRoot={session.isRoot}
            loading={session.loading}
            roleForm={roleForm}
            setRoleForm={setRoleForm}
            onCreateRole={handleCreateRole}
          />
          <UsersPanel
            users={users}
            roles={roles}
            cargos={cargos}
            isRoot={session.isRoot}
            loading={session.loading}
            userForm={userForm}
            setUserForm={setUserForm}
            onCreateUser={handleCreateUser}
            onSelectRole={selectRole}
          />
        </section>
      ) : null}
    </>
  );
}
