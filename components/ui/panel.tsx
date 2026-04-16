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
      className="surface-card min-w-0 overflow-hidden rounded-3xl border p-4 backdrop-blur transition-colors sm:p-6"
    >
      <div className="mb-4 flex min-w-0 w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="min-w-0 break-words text-xl font-semibold tracking-tight">{title}</h2>
        {right ? <div className="max-w-full self-start sm:self-auto">{right}</div> : null}
      </div>
      {children}
    </section>
  );
}
