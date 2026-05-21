"use client";

import { useRouter } from "next/navigation";

type PageBackLinkProps = {
  href: string;
  label?: string;
  className?: string;
  /** Muestra flecha Material y estilo más visible (marca). */
  variant?: "default" | "corporate";
};

const defaultClassName =
  "relative z-10 inline-flex cursor-pointer items-center rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-brand-primary/30 hover:bg-brand-primary/8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

const corporateClassName =
  "relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-brand-primary/40 bg-gradient-to-br from-brand-primary/14 via-white to-brand-primary/8 px-4 py-2.5 text-sm font-semibold text-ink shadow-[0_10px_28px_-18px_rgba(20,68,108,0.55)] transition hover:border-brand-primary hover:bg-brand-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

function normalizeLabel(label: string) {
  return label.replace(/^←\s*/, "").trim();
}

export function PageBackLink({
  href,
  label = "Volver",
  className,
  variant = "default"
}: PageBackLinkProps) {
  const router = useRouter();
  const resolvedClass =
    className ?? (variant === "corporate" ? corporateClassName : defaultClassName);
  const displayLabel = normalizeLabel(label);

  function handleBack() {
    router.push(href);
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className={variant === "corporate" ? `group ${resolvedClass}` : resolvedClass}
    >
      {variant === "corporate" ? (
        <span
          className="material-symbols-rounded text-[22px] text-brand-primary transition-colors group-hover:text-white"
          aria-hidden
        >
          arrow_back
        </span>
      ) : (
        <span className="mr-1" aria-hidden>
          ←
        </span>
      )}
      <span>{displayLabel}</span>
    </button>
  );
}
