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
    <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2.5">
      <span className="text-sm text-brand.gray">Buscar</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full border-none bg-transparent p-0 text-sm outline-none focus:ring-0"
      />
    </label>
  );
}
