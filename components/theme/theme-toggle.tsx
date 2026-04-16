"use client";

import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/providers/theme-provider";

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { preference, theme, setThemePreference, toggleTheme } = useTheme();

  return (
    <div
      className={`rounded-[1.5rem] border border-white/70 bg-[color:var(--surface-overlay)] p-1.5 shadow-[var(--shadow-soft)] backdrop-blur ${className}`}
    >
      <Switch
        checked={theme === "dark"}
        onCheckedChange={() => toggleTheme()}
        label={theme === "dark" ? "Modo oscuro" : "Modo claro"}
        description={
          preference === "system"
            ? "Siguiendo preferencia del dispositivo"
            : "Preferencia guardada en este navegador"
        }
      />
      <button
        type="button"
        onClick={() => setThemePreference("system")}
        className="mt-1.5 w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-brand-gray transition hover:bg-brand-primary/8 hover:text-brand-primary"
      >
        Volver a modo automático
      </button>
    </div>
  );
}

