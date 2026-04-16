"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type ModalSurfaceProps = {
  children: React.ReactNode;
  className?: string;
  onBackdropClick?: () => void;
};

export function ModalSurface({
  children,
  className = "",
  onBackdropClick
}: ModalSurfaceProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  if (!mounted) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[color:var(--overlay)] px-4 py-6 backdrop-blur-[6px]"
      onClick={() => onBackdropClick?.()}
    >
      <div
        className={`surface-card-strong max-h-[calc(100vh-3rem)] w-full max-w-lg overflow-y-auto rounded-[2rem] border p-6 backdrop-blur ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
