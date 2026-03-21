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
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[rgba(11,30,46,0.22)] px-4 py-6 backdrop-blur-[6px]"
      onClick={() => onBackdropClick?.()}
    >
      <div
        className={`w-full max-w-lg rounded-[2rem] border border-white/80 bg-white/92 p-6 shadow-[0_30px_100px_-55px_rgba(14,17,22,0.6)] backdrop-blur ${className}`}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
