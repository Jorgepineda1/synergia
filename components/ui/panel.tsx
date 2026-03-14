export function Panel({
  title,
  children,
  right,
  id
}: {
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-[0_25px_80px_-55px_rgba(14,17,22,0.55)] backdrop-blur"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}
