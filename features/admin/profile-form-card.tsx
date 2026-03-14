"use client";

import type { FormEvent } from "react";
import { useState, forwardRef, useImperativeHandle } from "react";

import { Field } from "@/components/ui/field";
import { MessageBanner } from "@/components/ui/message-banner";
import { useAdminModuleContext } from "@/features/admin/admin-module-provider";
import { updateUser } from "@/lib/services/admin";
import type { UserRead } from "@/lib/types/user";

export const ProfileFormCard = forwardRef<
  { submit: () => void },
  { user: UserRead; onSubmit?: (formData: any) => void }
>(function ProfileFormCard({ user, onSubmit }, ref) {

  const { session, roles, cargos, gerencias, load } = useAdminModuleContext();

  const [profileForm, setProfileForm] = useState({
    fullName: user.full_name ?? "",
    email: user.email,
    isActive: user.is_active,
    roleId: user.role?.id ?? null,
    cargoId: user.cargo?.id ?? null
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    submit: () => {
      const form = document.querySelector("form") as HTMLFormElement;
      if (form) form.requestSubmit();
    }
  }), []);

  const selectedGerenciaId = profileForm.cargoId
    ? cargos.find(c => c.id === profileForm.cargoId)?.area.gerencia.id
    : null;

  const availableCargos = selectedGerenciaId
    ? cargos.filter(cargo => cargo.area.gerencia.id === selectedGerenciaId)
    : [];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault();

    if (!session.authHeader) return;

    setLoading(true);
    setError(null);
    setNotice(null);

    try {

      await updateUser(session.authHeader, user.id, {
        email: profileForm.email,
        full_name: profileForm.fullName,
        is_active: profileForm.isActive,
        role_id: profileForm.roleId ?? undefined,
        cargo_id: profileForm.cargoId ?? undefined
      });

      await load();

      setNotice("Perfil actualizado correctamente");

      if (onSubmit) {
        onSubmit(profileForm);
      }

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Error al actualizar el perfil"
      );

    } finally {
      setLoading(false);
    }
  };

  return (

    <form
      onSubmit={handleSubmit}
      className="grid gap-6 rounded-2xl border border-brand.primary/10 bg-brand.primary/[0.03] p-6"
    >

      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold uppercase tracking-[0.16em] text-ink">
          Modificar Perfil
        </h2>
        <p className="text-sm text-brand.gray">
          Actualiza la información del usuario
        </p>
      </div>

      {error && (
        <MessageBanner
          variant="error"
          message={error}
        />
      )}

      {notice && (
        <MessageBanner
          variant="success"
          message={notice}
        />
      )}

      <div className="grid gap-4">

        {/* Username */}
        <div className="grid gap-4 md:grid-cols-2">

          <div>
            <label className="block text-sm font-semibold text-brand.gray">
              Username
            </label>
            <input
              type="text"
              value={user.username}
              disabled
              className="mt-2 w-full rounded-lg border border-brand.gray/20 bg-brand.gray/5 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand.gray">
              ID
            </label>
            <input
              type="text"
              value={user.id}
              disabled
              className="mt-2 w-full rounded-lg border border-brand.gray/20 bg-brand.gray/5 px-3 py-2 text-sm"
            />
          </div>

        </div>

        {/* Editable */}

        <div className="grid gap-4 md:grid-cols-2">

          <Field
            label="Nombre completo"
            value={profileForm.fullName}
            onChange={(value) =>
              setProfileForm(prev => ({ ...prev, fullName: value }))
            }
            disabled={loading}
          />

          <Field
            label="Email"
            type="email"
            value={profileForm.email}
            onChange={(value) =>
              setProfileForm(prev => ({ ...prev, email: value }))
            }
            disabled={loading}
          />

        </div>

        {/* Roles */}

        <div>

          <label className="block text-sm font-semibold mb-2">
            Rol
          </label>

          <select
            value={profileForm.roleId ?? ""}
            onChange={(e) =>
              setProfileForm(prev => ({
                ...prev,
                roleId: e.target.value ? Number(e.target.value) : null
              }))
            }
            disabled={loading}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >

            <option value="">Sin rol</option>

            {roles.map(role => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}

          </select>

        </div>

        {/* Cargo */}

        <div>

          <label className="block text-sm font-semibold mb-2">
            Cargo
          </label>

          <select
            value={profileForm.cargoId ?? ""}
            onChange={(e) =>
              setProfileForm(prev => ({
                ...prev,
                cargoId: e.target.value ? Number(e.target.value) : null
              }))
            }
            disabled={loading}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          >

            <option value="">Seleccionar cargo</option>

            {cargos.map(cargo => (
              <option key={cargo.id} value={cargo.id}>
                {cargo.name}
              </option>
            ))}

          </select>

        </div>

        {/* Activo */}

        <div className="flex items-center gap-3">

          <input
            type="checkbox"
            checked={profileForm.isActive}
            onChange={(e) =>
              setProfileForm(prev => ({
                ...prev,
                isActive: e.target.checked
              }))
            }
          />

          <label className="text-sm font-semibold">
            Usuario activo
          </label>

        </div>

      </div>

      {/* BOTON GUARDAR */}

      <div className="flex justify-end">

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-brand.primary px-5 py-2 text-white text-sm font-semibold"
        >
          {loading ? "Guardando..." : "Guardar cambios"}
        </button>

      </div>

    </form>
  );

});