"use client";

import { useEffect, useMemo, useState } from "react";

import type { TableFilterConfig, TableSearchConfig } from "@/lib/table-configs/types";

export function useDataTable<T>({
  rows,
  filters = [],
  search,
  initialPageSize = 5
}: {
  rows?: T[] | null;
  filters?: TableFilterConfig<T>[];
  search?: TableSearchConfig<T>;
  initialPageSize?: number;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [filterValues, setFilterValues] = useState<Record<string, string | boolean>>({});

  const safeRows = rows ?? [];

  const filteredRows = useMemo(() => {
    return safeRows.filter((row) => {
      if (search && query.trim()) {
        if (!search.matches(row, query.trim().toLowerCase())) {
          return false;
        }
      }

      for (const filter of filters) {
        const rawValue = filterValues[filter.id];

        if (filter.type === "select") {
          if (!rawValue || rawValue === "all") continue;
          const rowValue = filter.getValue(row) ?? "";
          if (String(rowValue) !== String(rawValue)) return false;
        }

        if (filter.type === "boolean") {
          if (!rawValue) continue;
          if (!filter.getValue(row)) return false;
        }
      }

      return true;
    });
  }, [filterValues, filters, query, safeRows, search]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [query, filterValues, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);

  function setFilterValue(id: string, value: string | boolean) {
    setFilterValues((previous) => ({
      ...previous,
      [id]: value
    }));
  }

  function clearFilters() {
    setQuery("");
    setFilterValues({});
    setPage(1);
  }

  return {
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
  };
}
