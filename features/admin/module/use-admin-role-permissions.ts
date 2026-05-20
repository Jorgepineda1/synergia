"use client";

import { useEffect, useState } from "react";

import type {
  AdminModuleSession,
  AdminPermission,
  PermissionCatalogFormState,
  PermissionFormState
} from "@/features/admin/module/types";
import {
  createPermission as createPermissionService,
  listPermissions,
  updatePermission as updatePermissionService,
  updateRole
} from "@/lib/services/admin";
import { listPermissionsByRole } from "@/lib/services/permissions";
import { isRealPermissionName } from "@/lib/types/permission";
import type { Role } from "@/lib/types/role";
import { useFeedback } from "@/providers/feedback-provider";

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
  const feedback = useFeedback();
  const [rolePermissions, setRolePermissions] = useState<
    Record<number, AdminPermission[]>
  >({});
  const [allPermissions, setAllPermissions] = useState<AdminPermission[]>([]);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    if (!session.authHeader || !session.canReadPermissions) return;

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
  }, [session, session.authHeader, session.canReadPermissions]);

  useEffect(() => {
    if (!session.authHeader || !session.canReadRoles || !roles.length) {
      setPermissionsLoaded(!session.canReadRoles);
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
  }, [rolePermissions, roles, session, session.authHeader, session.canReadRoles]);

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
    if (!session.authHeader || !session.canUpdateRoles) return;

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
    if (!session.authHeader || (!session.canUpdateRoles && !session.canCreatePermissions)) {
      return false;
    }

    session.setError(null);
    session.setNotice(null);

    const currentPermissions = getPermissionsByRoleId(roleId);

    try {
      let permissionId = payload.selectedPermissionId;

      if (!permissionId) {
        if (!session.canCreatePermissions) {
          session.setError("Tu usuario no tiene permisos para crear permisos.");
          return false;
        }
        if (!isRealPermissionName(payload.name)) {
          session.setError("Ese permiso no pertenece al catalogo real del backend.");
          return false;
        }
        const created = await createPermissionService(session.authHeader, {
          name: payload.name,
          description: payload.description || null
        });
        permissionId = created.id;
        setAllPermissions((previous) =>
          [...previous, created].sort((a, b) => a.id - b.id)
        );
      }

      await feedback.withLoading(
        {
          title: "Actualizando permisos",
          description: "Estamos asignando el permiso al rol seleccionado."
        },
        () =>
          persistRolePermissions(roleId, [
            ...currentPermissions.map((permission) => permission.id),
            permissionId
          ])
      );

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
    if (!session.authHeader || !session.canUpdateRoles) return false;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: "Actualizando permisos",
          description: "Estamos retirando el permiso del rol."
        },
        () =>
          persistRolePermissions(
            roleId,
            getPermissionsByRoleId(roleId)
              .filter((permission) => permission.id !== permissionId)
              .map((permission) => permission.id)
          )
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

  async function toggleRoleState(roleId: number) {
    if (!session.authHeader || !session.canUpdateRoles) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const role = roles.find((item) => item.id === roleId);
      if (!role) return;

      await feedback.withLoading(
        {
          title: role.state ? "Desactivando rol" : "Activando rol",
          description: "Estamos actualizando el estado del rol."
        },
        async () => {
          await updateRole(session.authHeader!, roleId, {
            state: !role.state
          });
          await load(session.authHeader!, session.canViewAdmin, session.isRoot);
        }
      );
      session.setNotice(`Rol ${role.name} ${role.state ? "desactivado" : "activado"}.`);
    } catch (err) {
      session.setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado del rol"
      );
    }
  }

  async function updateRoleCatalog(
    roleId: number,
    payload: { name: string; description: string }
  ) {
    if (!session.authHeader || !session.canUpdateRoles) return false;

    session.setError(null);
    session.setNotice(null);

    try {
      await feedback.withLoading(
        {
          title: "Actualizando rol",
          description: "Estamos guardando el nombre y la descripcion del rol."
        },
        async () => {
          await updateRole(session.authHeader!, roleId, {
            name: payload.name,
            description: payload.description || null
          });
          await load(session.authHeader!, session.canViewAdmin, session.isRoot);
        }
      );

      session.setNotice("Rol actualizado.");
      return true;
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el rol"
      );
      return false;
    }
  }

  async function createPermissionCatalog(payload: PermissionCatalogFormState) {
    if (!session.authHeader || !session.canCreatePermissions) return false;

    session.setError(null);
    session.setNotice(null);

    if (!isRealPermissionName(payload.name)) {
      session.setError("Ese permiso no pertenece al catalogo real del backend.");
      return false;
    }

    try {
      const created = await feedback.withLoading(
        {
          title: "Creando permiso",
          description: "Estamos registrando el permiso en el catalogo."
        },
        () =>
          createPermissionService(session.authHeader!, {
            name: payload.name,
            description: payload.description || null
          })
      );

      setAllPermissions((previous) =>
        [...previous, created].sort((a, b) => a.id - b.id)
      );
      session.setNotice("Permiso creado.");
      return true;
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo crear el permiso"
      );
      return false;
    }
  }

  async function updatePermissionCatalog(
    permissionId: number,
    payload: { name: string; description: string }
  ) {
    if (!session.authHeader || !session.canUpdatePermissions) return false;

    session.setError(null);
    session.setNotice(null);

    if (!isRealPermissionName(payload.name)) {
      session.setError("Ese permiso no pertenece al catalogo real del backend.");
      return false;
    }

    try {
      const updated = await feedback.withLoading(
        {
          title: "Actualizando permiso",
          description: "Estamos guardando el nombre y la descripcion del permiso."
        },
        () =>
          updatePermissionService(session.authHeader!, permissionId, {
            name: payload.name,
            description: payload.description || null
          })
      );

      setAllPermissions((previous) =>
        previous
          .map((permission) =>
            permission.id === permissionId ? updated : permission
          )
          .sort((a, b) => a.id - b.id)
      );
      setRolePermissions((previous) => {
        const next = { ...previous };
        for (const [roleId, permissions] of Object.entries(next)) {
          next[Number(roleId)] = permissions.map((permission) =>
            permission.id === permissionId ? updated : permission
          );
        }
        return next;
      });
      session.setNotice("Permiso actualizado.");
      return true;
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el permiso"
      );
      return false;
    }
  }

  async function togglePermissionState(permissionId: number) {
    if (!session.authHeader || !session.canUpdatePermissions) return;

    const permission = allPermissions.find((item) => item.id === permissionId);
    if (!permission) return;

    session.setError(null);
    session.setNotice(null);

    try {
      const updated = await feedback.withLoading(
        {
          title: permission.state ? "Desactivando permiso" : "Activando permiso",
          description: "Estamos actualizando el estado del permiso."
        },
        () =>
          updatePermissionService(session.authHeader!, permissionId, {
            state: !permission.state
          })
      );

      setAllPermissions((previous) =>
        previous.map((item) => (item.id === permissionId ? updated : item))
      );
      setRolePermissions((previous) => {
        const next = { ...previous };
        for (const [roleId, permissions] of Object.entries(next)) {
          next[Number(roleId)] = permissions.map((item) =>
            item.id === permissionId ? updated : item
          );
        }
        return next;
      });
      session.setNotice(
        `Permiso ${permission.state ? "desactivado" : "activado"}.`
      );
    } catch (err) {
      session.setError(
        err instanceof Error ? err.message : "No se pudo actualizar el permiso"
      );
    }
  }

  return {
    permissions: allPermissions,
    permissionsLoaded,
    getPermissionsByRoleId,
    getUnassignedPermissionsByRoleId,
    createPermissionForRole,
    createPermissionCatalog,
    updatePermissionCatalog,
    togglePermissionState,
    updateRoleCatalog,
    unassignPermissionFromRole,
    toggleRoleState
  };
}
