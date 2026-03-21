import { Panel } from "@/components/ui/panel";
import type { UserSession } from "@/lib/types/user";

export function SessionSummary({ currentUser }: { currentUser: UserSession }) {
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
        <p>
          <span className="font-medium text-black/60">Registro:</span>{" "}
          {currentUser.state ? "Vigente" : "Eliminado"}
        </p>
        <div className="pt-2">
          <p className="mb-2 font-medium text-black/60">Rol</p>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-brand-primary/20 bg-brand-primary/5 px-3 py-1 text-xs font-semibold text-brand-primary">
              {currentUser.role?.name ?? "Sin rol"}
            </span>
          </div>
        </div>
        <div className="pt-2">
          <p className="mb-2 font-medium text-black/60">Cargo</p>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-brand-primary/20 bg-brand-primary/5 px-3 py-1 text-xs font-semibold text-brand-primary">
              {currentUser.cargo?.name ?? "Sin cargo"}
            </span>
          </div>
        </div>
        <p>
          <span className="font-medium text-black/60">Area:</span>{" "}
          {currentUser.cargo?.area.name ?? "Sin area"}
        </p>
        <p>
          <span className="font-medium text-black/60">Gerencia:</span>{" "}
          {currentUser.cargo?.area.gerencia.name ?? "Sin gerencia"}
        </p>
      </div>
    </Panel>
  );
}
