"use client";

import { useEffect, useState } from "react";

import type {
  AdminModuleSession,
  AdminPermission,
  PermissionFormState
} from "@/features/admin/module/types";
import {
  createPermission,
  deactivateRole as deactivateRoleService,
  listPermissions,
  updateRole
} from "@/lib/services/admin";
import { listPermissionsByRole } from "@/lib/services/permissions";
import type { Role } from "@/lib/types/role";

type UseAdminRolePermissionsParams = {
  session: AdminModuleSession;
  roles: Role[];
  load: (authHeader: string, canViewAdmin: boolean, isRoot: boolean) => Promise<void>;
};

export function useAdminRolePermissions({
  session,
  roles,
  load
}: UseAdminRolePermissionsParams) {
  const [rolePermissions, setRolePermissions] = useState<
    Record<number, AdminPermission[]>
  >({});
  const [allPermissions, setAllPermissions] = useState<AdminPermission[]>([]);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    if (!session.authHeader || !session.isRoot) return;

    let cancelled = false;

    void listPermissions(session.authHeader)
      .then((response) => {
        if (cancelled) return;
        setAllPermissions(response.items);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "No se pudo cargar el catalogo de permisos";
        session.setError(message);
      });

    return () => {
      cancelled = true;
    };
  }, [session, session.authHeader, session.isRoot]);

  useEffect(() => {
    if (!session.authHeader || !session.isRoot || !roles.length) {
      setPermissionsLoaded(!session.isRoot);
      return;
    }

    let cancelled = false;
    const pendingRoleIds = roles
      .map((role) => role.id)
      .filter((roleId) => rolePermissions[roleId] === undefined);

    if (!pendingRoleIds.length) {
      setPermissionsLoaded(true);
      return;
    }

    setPermissionsLoaded(false);

    void Promise.all(
      pendingRoleIds.map(async (roleId) => ({
        roleId,
        permissions: (await listPermissionsByRole(session.authHeader!, roleId)).items
      }))
    )
      .then((entries) => {
        if (cancelled) return;

        setRolePermissions((previous) => {
          const next = { ...previous };
          for (const entry of entries) {
            next[entry.roleId] = entry.permissions;
          }
          return next;
        });
        setPermissionsLoaded(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        const message =
          err instanceof Error ? err.message : "No se pudieron cargar los permisos";
        session.setError(message);
        setPermissionsLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [rolePermissions, roles, session, session.authHeader, session.isRoot]);

  function getPermissionsByRoleId(roleId: number) {
    return rolePermissions[roleId] ?? [];
  }

  function getUnassignedPermissionsByRoleId(roleId: number) {
    const assignedPermissionIds = new Set(
      getPermissionsByRoleId(roleId).map((permission) => permission.id)
    );

    return allPermissions.filter(
      (permission) => permission.state && !assignedPermissionIds.has(permission.id)
    );
  }

  async function persistRolePermissions(roleId: number, permissionIds: number[]) {
    if (!session.authHeader || !session.isRoot) return;

    await updateRole(session.authHeader, roleId, {
      permission_ids: permissionIds
    });

    const refreshedPermissions = await listPermissionsByRole(session.authHeader, roleId);
    setRolePermissions((previous) => ({
      ...previous,
      [roleId]: refreshedPermissions.items
    }));
  }

  async function createPermissionForRole(
    roleId: number,
    payload: PermissionFormState
  ) {
    if (!session.authHeader || !session.isRoot) return false;

    session.setError(null);
    session.setNotice(null);

    const currentPermissions = getPermissionsByRoleId(roleId);

    try {
      let permissionId = payload.selectedPermissionId;

      if (!permissionId) {
        const created = await createPermission(session.authHeader, {
          name: payload.name,
          description: payload.description || null
        });
        permissionId = created.id;
        setAllPermissions((previous) =>
          [...previous, created].sort((a, b) => a.id - b.id)
        );
      }

      await persistRolePermissions(roleId, [
        ...currentPermissions.map((permission) => permission.id),
        permissionId
      ]);

      session.setNotice("Permiso asignado al rol.");
      return true;
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo asignar el permiso al rol"
      );
      return false;
    }
  }

  async function unassignPermissionFromRole(roleId: number, permissionId: number) {
    if (!session.authHeader || !session.isRoot) return false;

    session.setError(null);
    session.setNotice(null);

    try {
      await persistRolePermissions(
        roleId,
        getPermissionsByRoleId(roleId)
          .filter((permission) => permission.id !== permissionId)
          .map((permission) => permission.id)
      );
      session.setNotice("Permiso retirado del rol.");
      return true;
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo retirar el permiso del rol"
      );
      return false;
    }
  }

  async function deactivateRole(roleId: number) {
    if (!session.authHeader || !session.isRoot) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const role = roles.find((item) => item.id === roleId);
      await deactivateRoleService(session.authHeader, roleId);
      await load(session.authHeader, session.canViewAdmin, session.isRoot);
      session.setNotice(`Rol ${role?.name ?? roleId} desactivado.`);
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo desactivar el rol"
      );
    }
  }

  return {
    permissionsLoaded,
    getPermissionsByRoleId,
    getUnassignedPermissionsByRoleId,
    createPermissionForRole,
    unassignPermissionFromRole,
    deactivateRole
  };
}
