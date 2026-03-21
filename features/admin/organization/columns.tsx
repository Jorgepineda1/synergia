import type { DataTableColumn } from "@/components/ui/data-table";
import type { Cargo } from "@/lib/types/cargo";
import type { Area, Gerencia } from "@/lib/types/user";

function renderStateBadge(isActive: boolean, activeLabel: string, inactiveLabel: string) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {isActive ? activeLabel : inactiveLabel}
    </span>
  );
}

function renderActionCell({
  canManage,
  isActive,
  onEdit,
  onToggleState
}: {
  canManage: boolean;
  isActive: boolean;
  onEdit: () => void;
  onToggleState: () => void | Promise<void>;
}) {
  if (!canManage) {
    return <span className="text-xs text-brand-gray">Solo lectura</span>;
  }

  return (
    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={onEdit}
        className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:border-brand-primary/25 hover:bg-brand-primary/6 hover:text-brand-primary"
      >
        Editar
      </button>
      <button
        type="button"
        onClick={() => void onToggleState()}
        className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
          isActive
            ? "border border-danger/20 bg-white text-danger hover:border-danger/30 hover:bg-danger/6"
            : "border border-emerald-200 bg-white text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50"
        }`}
      >
        {isActive ? "Desactivar" : "Activar"}
      </button>
    </div>
  );
}

export function createGerenciaColumns({
  canManage,
  onEdit,
  onToggleState
}: {
  canManage: boolean;
  onEdit: (gerenciaId: number) => void;
  onToggleState: (gerenciaId: number) => void | Promise<void>;
}): DataTableColumn<Gerencia>[] {
  return [
    {
      id: "nombre",
      header: "Gerencia",
      cell: (gerencia) => <span className="font-semibold text-ink">{gerencia.name}</span>
    },
    {
      id: "descripcion",
      header: "Descripcion",
      cell: (gerencia) => gerencia.description ?? "Sin descripcion"
    },
    {
      id: "estado",
      header: "Estado",
      cell: (gerencia) => renderStateBadge(gerencia.state, "Activa", "Inactiva")
    },
    {
      id: "accion",
      header: "Acciones",
      className: "text-right",
      cell: (gerencia) =>
        renderActionCell({
          canManage,
          isActive: gerencia.state,
          onEdit: () => onEdit(gerencia.id),
          onToggleState: () => onToggleState(gerencia.id)
        })
    }
  ];
}

export function createAreaColumns({
  canManage,
  onEdit,
  onToggleState
}: {
  canManage: boolean;
  onEdit: (areaId: number) => void;
  onToggleState: (areaId: number) => void | Promise<void>;
}): DataTableColumn<Area>[] {
  return [
    {
      id: "nombre",
      header: "Area",
      cell: (area) => <span className="font-semibold text-ink">{area.name}</span>
    },
    {
      id: "gerencia",
      header: "Gerencia",
      cell: (area) => area.gerencia.name
    },
    {
      id: "estado",
      header: "Estado",
      cell: (area) => renderStateBadge(area.state, "Activa", "Inactiva")
    },
    {
      id: "accion",
      header: "Acciones",
      className: "text-right",
      cell: (area) =>
        renderActionCell({
          canManage,
          isActive: area.state,
          onEdit: () => onEdit(area.id),
          onToggleState: () => onToggleState(area.id)
        })
    }
  ];
}

export function createCargoColumns({
  canManage,
  onEdit,
  onToggleState
}: {
  canManage: boolean;
  onEdit: (cargoId: number) => void;
  onToggleState: (cargoId: number) => void | Promise<void>;
}): DataTableColumn<Cargo>[] {
  return [
    {
      id: "nombre",
      header: "Cargo",
      cell: (cargo) => <span className="font-semibold text-ink">{cargo.name}</span>
    },
    {
      id: "area",
      header: "Area",
      cell: (cargo) => cargo.area.name
    },
    {
      id: "gerencia",
      header: "Gerencia",
      cell: (cargo) => cargo.area.gerencia.name
    },
    {
      id: "estado",
      header: "Estado",
      cell: (cargo) => renderStateBadge(cargo.state, "Activo", "Inactivo")
    },
    {
      id: "accion",
      header: "Acciones",
      className: "text-right",
      cell: (cargo) =>
        renderActionCell({
          canManage,
          isActive: cargo.state,
          onEdit: () => onEdit(cargo.id),
          onToggleState: () => onToggleState(cargo.id)
        })
    }
  ];
}
