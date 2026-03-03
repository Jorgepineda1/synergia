export function MessageBanner({
  variant,
  message
}: {
  variant: "success" | "error";
  message: string;
}) {
  const styles =
    variant === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-danger/20 bg-danger/5 text-danger";

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${styles}`}>{message}</div>
  );
}
