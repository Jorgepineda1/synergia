export function MessageBanner({
  variant,
  message
}: {
  variant: "success" | "error";
  message: string;
}) {
  const styles =
    variant === "success"
      ? "border-brand.primary/25 bg-brand.primary/5 text-brand.primary"
      : "border-danger/20 bg-danger/5 text-danger";

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${styles}`}>{message}</div>
  );
}
