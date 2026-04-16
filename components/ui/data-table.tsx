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
  mobileHeader?: string;
  className?: string;
  hideOnMobile?: boolean;
  cell: (row: T) => React.ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  filters = [],
  search,
  pageSizeOptions = [5, 10, 20],
  initialPageSize = 5,
  emptyMessage = "No hay datos para mostrar."
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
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
              options={filter.options ?? filter.getOptions?.(rows) ?? []}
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

  const skeletonRows = useMemo(
    () =>
      Array.from({
        length: Math.min(Math.max(initialPageSize, 3), 6)
      }),
    [initialPageSize]
  );

  const mobileColumns = useMemo(
    () => columns.filter((column) => !column.hideOnMobile),
    [columns]
  );

  return (
    <div className="grid min-w-0 gap-4 overflow-x-hidden">
      {(search || filters.length) ? (
        <div className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-black/5 bg-sand/60 p-3 sm:p-4">
          <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)] lg:items-end">
            {search ? (
              <TableSearch
                placeholder={search.placeholder}
                value={query}
                onChange={setQuery}
              />
            ) : null}
            <div className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              {renderedFilters}
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 text-xs text-brand-gray">
            <span>{loading ? "Cargando resultados..." : `${filteredRows.length} resultados`}</span>
            <button
              type="button"
              onClick={clearFilters}
              disabled={loading}
              className="max-w-full rounded-full border border-brand-primary/25 bg-white px-3 py-1.5 font-semibold text-brand-primary transition hover:border-brand-primary/35 hover:bg-brand-primary/6"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      ) : null}

      <div className="min-w-0 overflow-hidden rounded-2xl border border-black/5">
        <div className="grid gap-3 p-3 md:hidden">
          {loading ? (
            skeletonRows.map((_, rowIndex) => (
              <article
                key={`mobile-loading-row-${rowIndex}`}
                className="overflow-hidden rounded-2xl border border-black/5 bg-white/75"
              >
                <div className="divide-y divide-black/5">
                  {mobileColumns.map((column, columnIndex) => (
                    <div
                      key={`mobile-loading-cell-${rowIndex}-${column.id}`}
                      className="grid grid-cols-[minmax(90px,110px)_minmax(0,1fr)] items-start"
                    >
                      <div className="flex h-full items-center bg-sand/60 px-4 py-3">
                        <div className="h-4 w-20 animate-pulse rounded-full bg-black/5" />
                      </div>
                      <div className="px-4 py-3">
                        <div
                          className={`h-5 animate-pulse rounded-full bg-black/5 ${
                            columnIndex === columns.length - 1 ? "w-24" : "w-full"
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))
          ) : paginatedRows.length ? (
            paginatedRows.map((row) => (
              <article
                key={rowKey(row)}
                className="min-w-0 overflow-hidden rounded-2xl border border-black/5 bg-white/75"
              >
                <div className="divide-y divide-black/5">
                  {mobileColumns.map((column) => (
                    <div
                      key={`${rowKey(row)}-${column.id}-mobile`}
                      className="grid min-w-0 grid-cols-[88px_minmax(0,1fr)] items-start sm:grid-cols-[104px_minmax(0,1fr)]"
                    >
                      <div className="flex h-full items-center bg-sand/60 px-4 py-3">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-gray sm:text-[11px] sm:tracking-[0.14em]">
                          {column.mobileHeader ?? column.header}
                        </span>
                      </div>
                      <div
                        className={`min-w-0 overflow-hidden px-4 py-3 text-sm text-ink [&_*]:max-w-full [&_*]:min-w-0 [&_a]:break-words [&_a]:whitespace-normal [&_button]:max-w-full [&_button]:whitespace-normal [&_button]:px-3 [&_div]:flex-wrap [&_div]:justify-start [&_div]:gap-2 ${column.className ?? ""}`}
                      >
                        <div className="min-w-0 break-words">{column.cell(row)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-2xl bg-white/75 px-4 py-8 text-center text-sm text-brand-gray">
              {loading ? "Estamos cargando los datos de la tabla..." : emptyMessage}
            </div>
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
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
              {loading ? (
                skeletonRows.map((_, rowIndex) => (
                  <tr
                    key={`loading-row-${rowIndex}`}
                    className="border-b border-black/5 bg-white/75"
                  >
                    {columns.map((column, columnIndex) => (
                      <td
                        key={`loading-cell-${rowIndex}-${column.id}`}
                        className={`px-4 py-3 align-top ${column.className ?? ""}`}
                      >
                        <div
                          className={`h-5 animate-pulse rounded-full bg-black/5 ${
                            columnIndex === 0
                              ? "w-24"
                              : columnIndex === columns.length - 1
                                ? "w-20"
                                : "w-full max-w-[220px]"
                          }`}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedRows.length ? (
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
                    {loading ? "Estamos cargando los datos de la tabla..." : emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-black/5 bg-white/70 px-3 py-3 sm:px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-brand-gray">Filas por página</span>
          <select
            value={pageSize}
            onChange={(event) => setPageSize(Number(event.target.value))}
            disabled={loading}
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
            disabled={loading || page <= 1}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 font-semibold text-ink transition hover:border-black/15 hover:bg-black/5 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="min-w-[110px] text-center text-brand-gray">
            {loading ? "Cargando..." : `Página ${page} de ${totalPages}`}
          </span>
          <button
            type="button"
            onClick={() => setPage(page + 1)}
            disabled={loading || page >= totalPages}
            className="rounded-xl border border-black/10 bg-white px-3 py-2 font-semibold text-ink transition hover:border-black/15 hover:bg-black/5 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  );
}
