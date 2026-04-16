"use client";

import type { TableFilterOption } from "@/lib/table-configs/types";

export function TableFilterDropdown({
  label,
  value,
  placeholder,
  options,
  onChange
}: {
  label: string;
  value: string;
  placeholder?: string;
  options: TableFilterOption[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid min-w-0 gap-1 text-sm">
      <span className="px-1 font-medium text-brand-gray">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[46px] min-w-0 w-full rounded-2xl border border-black/10 bg-white px-3 text-sm outline-none transition focus:border-brand-primary"
      >
        <option value="all">{placeholder ?? `Todos los ${label.toLowerCase()}`}</option>
        {options.map((option) => (
          <option key={`${label}-${option.value}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
