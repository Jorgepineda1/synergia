"use client";

export function TableSearch({
  placeholder,
  value,
  onChange
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-w-0 w-full overflow-hidden rounded-2xl border border-black/10 bg-white px-3 py-2.5">
      <span className="shrink-0 text-sm text-brand-gray">Buscar</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 border-none bg-transparent p-0 pl-3 text-sm outline-none focus:ring-0"
      />
    </label>
  );
}
