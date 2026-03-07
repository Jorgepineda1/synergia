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
  onClick
}: {
  canManage: boolean;
  isActive: boolean;
  onClick: () => void;
}) {
  if (!canManage) {
    return <span className="text-xs text-brand.gray">Solo lectura</span>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!isActive}
      className="rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-sm font-semibold text-danger disabled:opacity-50"
    >
      Eliminar
    </button>
  );
}

export function createGerenciaColumns({
  canManage,
  onDeactivate
}: {
  canManage: boolean;
  onDeactivate: (gerenciaId: number) => void;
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
      header: "Accion",
      className: "text-right",
      cell: (gerencia) =>
        renderActionCell({
          canManage,
          isActive: gerencia.state,
          onClick: () => onDeactivate(gerencia.id)
        })
    }
  ];
}

export function createAreaColumns({
  canManage,
  onDeactivate
}: {
  canManage: boolean;
  onDeactivate: (areaId: number) => void;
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
      header: "Accion",
      className: "text-right",
      cell: (area) =>
        renderActionCell({
          canManage,
          isActive: area.state,
          onClick: () => onDeactivate(area.id)
        })
    }
  ];
}

export function createCargoColumns({
  canManage,
  onDeactivate
}: {
  canManage: boolean;
  onDeactivate: (cargoId: number) => void;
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
      header: "Accion",
      className: "text-right",
      cell: (cargo) =>
        renderActionCell({
          canManage,
          isActive: cargo.state,
          onClick: () => onDeactivate(cargo.id)
        })
    }
  ];
}
