import { Panel } from "@/components/ui/panel";
import { StatusRow } from "@/components/ui/status-row";

export function IntegrationStatusPanel({
  apiBaseUrl,
  isRoot,
  canViewAdmin,
  permissionsCount
}: {
  apiBaseUrl: string;
  isRoot: boolean;
  canViewAdmin: boolean;
  permissionsCount: number;
}) {
  return (
    <Panel title="Estado de integracion">
      <div className="grid gap-3 text-sm">
        <StatusRow label="Backend URL" value={apiBaseUrl} />
        <StatusRow label="Autenticacion" value="Basic Auth (Sprint 1)" />
        <StatusRow
          label="Permisos cargados"
          value={`${permissionsCount} permisos efectivos`}
        />
        <StatusRow
          label="Carga administrativa"
          value={canViewAdmin ? "Roles y usuarios visibles" : "Sin acceso admin"}
        />
        <StatusRow
          label="Rol operativo"
          value={isRoot ? "ROOT" : "No ROOT"}
        />
      </div>
    </Panel>
  );
}
