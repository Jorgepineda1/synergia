"use client";

import { useMemo } from "react";

import { useDataTable } from "@/hooks/use-data-table";
import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";
import { TableActiveFilter } from "@/components/ui/table-active-filter";
import { TableFilterDropdown } from "@/components/ui/table-filter-dropdown";
import { TableSearch } from "@/components/ui/table-search";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  className?: string;
  cell: (row: T) => React.ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  filters = [],
  search,
  pageSizeOptions = [5, 10, 20],
  initialPageSize = 5,
  emptyMessage = "No hay datos para mostrar."
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  filters?: TableFilterConfig<T>[];
  search?: TableSearchConfig<T>;
  pageSizeOptions?: number[];
  initialPageSize?: number;
  emptyMessage?: string;
}) {
  const {
    clearFilters,
    filterValues,
    filteredRows,
    page,
    pageSize,
    paginatedRows,
    query,
    setFilterValue,
    setPage,
    setPageSize,
    setQuery,
    totalPages
  } = useDataTable({
    rows,
    filters,
    search,
    initialPageSize
  });

  const renderedFilters = useMemo(
    () =>
      filters.map((filter) => {
        if (filter.type === "select") {
          return (
            <TableFilterDropdown
              key={filter.id}
              label={filter.label}
              value={String(filterValues[filter.id] ?? "all")}
              placeholder={filter.placeholder}
              options={filter.getOptions(rows)}
              onChange={(value) => setFilterValue(filter.id, value)}
            />
          );
        }

        return (
          <TableActiveFilter
            key={filter.id}
            label={filter.checkboxLabel}
            checked={Boolean(filterValues[filter.id] ?? false)}
            onChange={(checked) => setFilterValue(filter.id, checked)}
          />
        );
      }),
    [filterValues, filters, rows, setFilterValue]
  );

  return (
    <div className="grid gap-4">
      {(search || filters.length) ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-sand/60 p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
            {search ? (
              <TableSearch
                placeholder={search.placeholder}
                value={query}
                onChange={setQuery}
              />
            ) : null}
            <div className="flex flex-wrap items-end gap-3">{renderedFilters}</div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-brand-gray">
            <span>{filteredRows.length} resultados</span>
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full border border-brand-primary/25 bg-white px-3 py-1.5 font-semibold text-brand-primary transition hover:border-brand-primary/35 hover:bg-brand-primary/6"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-black/5">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white">
              <tr className="border-b border-black/10 text-black/60">
                {columns.map((column) => (
                  <th
                    key={column.id}
                    className={`px-4 py-3 font-medium ${column.className ?? ""}`}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length ? (
                paginatedRows.map((row) => (
                  <tr key={rowKey(row)} className="border-b border-black/5 bg-white/75">
                    {columns.map((column) => (
                      <td
                        key={`${rowKey(row)}-${column.id}`}
                        className={`px-4 py-3 align-top ${column.className ?? ""}`}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr className="bg-white/75">
                  <td
                    colSpan={columns.length}
                    className="px-4 py-8 text-center text-sm text-brand-gray"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-white/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-brand-gray">Filas por página</span>
          <select
            value={pageSize}
            onChange={(event) => setPageSize(Number(event.target.value))}
            className="h-10 rounded-xl border border-black/10 bg-white px-3 outline-none focus:border-brand-primary"
          >
            {pageSizeOptions.map((size) => (
              <option key={`page-size-${size}`} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 font-semibold text-ink transition hover:border-black/15 hover:bg-black/5 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="min-w-[110px] text-center text-brand-gray">
            Página {page} de {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 font-semibold text-ink transition hover:border-black/15 hover:bg-black/5 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
