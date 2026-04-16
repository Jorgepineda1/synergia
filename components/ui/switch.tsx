"use client";

type SwitchProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
};

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className = ""
}: SwitchProps) {
  return (
    <label
      className={`inline-flex min-h-[46px] items-center gap-3 rounded-2xl border surface-card px-4 py-2 text-sm text-ink transition ${
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      } ${className}`}
    >
      <span className="relative inline-flex h-7 w-12 shrink-0 items-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onCheckedChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="absolute inset-0 rounded-full bg-[color:var(--border-strong)] transition peer-checked:bg-brand-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-primary/40" />
        <span className="absolute left-1 h-5 w-5 rounded-full bg-[color:var(--bg-elevated-strong)] shadow-[0_4px_10px_rgba(11,30,46,0.18)] transition-transform duration-200 peer-checked:translate-x-5" />
      </span>

      {label || description ? (
        <span className="grid gap-0.5">
          {label ? <span className="font-medium text-ink">{label}</span> : null}
          {description ? (
            <span className="text-xs text-brand-gray">{description}</span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
}
