export function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-black/8 bg-white/70 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-black/55">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
