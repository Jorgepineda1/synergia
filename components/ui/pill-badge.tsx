export function PillBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-brand-primary/15 bg-brand-primary/5 px-3 py-1 text-xs font-semibold text-brand-primary">
      {label}
    </span>
  );
}
