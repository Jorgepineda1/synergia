export function ModuleNav({
  title,
  subtitle
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <section className="rounded-[2rem] border border-white/80 bg-white/80 p-5 shadow-[0_25px_80px_-55px_rgba(14,17,22,0.55)] backdrop-blur">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-primary">
          {title}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
          {subtitle}
        </h1>
      </div>
    </section>
  );
}
