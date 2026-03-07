"use client";

export function TableActiveFilter({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex h-[46px] items-center gap-2 rounded-2xl border border-black/10 bg-white px-4 text-sm font-medium text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-brand-primary"
      />
      {label}
    </label>
  );
}
