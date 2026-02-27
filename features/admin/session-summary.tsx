import { Panel } from "@/components/ui/panel";
import type { UserPublic } from "@/lib/types/user";

export function SessionSummary({ currentUser }: { currentUser: UserPublic }) {
  return (
    <Panel id="admin" title="Sesion actual">
      <div className="grid gap-2 text-sm">
        <p>
          <span className="font-medium text-black/60">Usuario:</span>{" "}
          <span className="font-semibold">{currentUser.username}</span>
        </p>
        <p>
          <span className="font-medium text-black/60">Nombre:</span>{" "}
          {currentUser.full_name ?? "Sin nombre"}
        </p>
        <p>
          <span className="font-medium text-black/60">Email:</span>{" "}
          {currentUser.email}
        </p>
        <p>
          <span className="font-medium text-black/60">Estado:</span>{" "}
          {currentUser.is_active ? "Activo" : "Inactivo"}
        </p>
        <div className="pt-2">
          <p className="mb-2 font-medium text-black/60">Roles</p>
          <div className="flex flex-wrap gap-2">
            {currentUser.roles.map((roleName) => (
              <span
                key={roleName}
                className="rounded-full border border-brand.primary/20 bg-brand.primary/5 px-3 py-1 text-xs font-semibold text-brand.primary"
              >
                {roleName}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}
