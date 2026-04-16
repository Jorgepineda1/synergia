"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export function ThemeFloatingToggle() {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[110] sm:bottom-5 sm:right-5">
      <div className="pointer-events-auto">
        <ThemeToggle className="max-w-[280px]" />
      </div>
    </div>
  );
}
