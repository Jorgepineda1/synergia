import { ThemeNavControl } from "@/components/theme/theme-nav-control";

export function ModuleNav({
  title,
  subtitle
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <section className="surface-card relative min-w-0 rounded-[2rem] border p-4 backdrop-blur transition-colors sm:p-5">
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-brand-accent">
            {title}
          </p>
          <h1 className="mt-2 break-words text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {subtitle}
          </h1>
        </div>
        <div className="shrink-0 self-end sm:self-auto">
          <ThemeNavControl />
        </div>
      </div>
    </section>
  );
}
