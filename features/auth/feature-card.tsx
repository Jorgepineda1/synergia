export function FeatureCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-brand.primary/10 bg-white/80 p-4">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-black/65">{detail}</p>
    </div>
  );
}
