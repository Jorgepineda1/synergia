import { ReactNode } from "react";

export function Field({
  label,
  value,
  onChange,
  type = "text",
  minLength,
  required = true,
  children,
  disabled = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  minLength?: number;
  required?: boolean;
  children?: ReactNode;
  disabled?: boolean;
}) {
  if (type === "select") {
    return (
      <label className="grid gap-1.5 text-sm">
        <span className="font-medium text-black/70">{label}</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          disabled={disabled}
          className="surface-input h-[52px] w-full rounded-2xl border px-4 outline-none transition focus:border-brand-primary appearance-none bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {children}
        </select>
      </label>
    );
  }

  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-black/70">{label}</span>
      <input
        type={type}
        value={value}
        minLength={minLength}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="surface-input h-[52px] w-full rounded-2xl border px-4 outline-none transition focus:border-brand-primary disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </label>
  );
}
