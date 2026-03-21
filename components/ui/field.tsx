export function Field({
  label,
  value,
  onChange,
  type = "text",
  minLength,
  required = true
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  minLength?: number;
  required?: boolean;
}) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-black/70">{label}</span>
      <input
        type={type}
        value={value}
        minLength={minLength}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-xl border border-black/10 bg-white px-3 py-2.5 outline-none transition focus:border-brand-primary"
      />
    </label>
  );
}
