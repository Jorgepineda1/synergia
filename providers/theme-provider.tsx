"use client";

import {
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
  type ReactNode
} from "react";

import { createRequiredContext } from "@/components/providers/create-required-context";
import {
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemePreference
} from "@/lib/theme/constants";

type ThemeContextValue = {
  preference: ThemePreference;
  theme: ResolvedTheme;
  setThemePreference: (nextTheme: ThemePreference) => void;
  toggleTheme: () => void;
};

const [ThemeProviderInternal, useTheme] =
  createRequiredContext<ThemeContextValue>("Theme");

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialPreference(): ThemePreference {
  if (typeof window === "undefined") {
    return "system";
  }

  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);

    if (
      storedTheme === "light" ||
      storedTheme === "dark" ||
      storedTheme === "system"
    ) {
      return storedTheme;
    }
  } catch {
    // fall back to system theme
  }

  return "system";
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === "system" ? getSystemTheme() : preference;
}

function applyResolvedTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(getInitialPreference);
  const [theme, setTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(getInitialPreference())
  );

  const syncTheme = useEffectEvent((nextPreference: ThemePreference) => {
    const nextTheme = resolveTheme(nextPreference);
    applyResolvedTheme(nextTheme);
    setTheme(nextTheme);
  });

  useEffect(() => {
    syncTheme(preference);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // ignore storage failures
    }
  }, [preference, syncTheme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    function handleSystemThemeChange() {
      if (preference !== "system") {
        return;
      }

      syncTheme("system");
    }

    mediaQuery.addEventListener("change", handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, [preference, syncTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      theme,
      setThemePreference: setPreference,
      toggleTheme: () => {
        setPreference((currentPreference) => {
          const currentTheme = resolveTheme(currentPreference);
          return currentTheme === "dark" ? "light" : "dark";
        });
      }
    }),
    [preference, theme]
  );

  return <ThemeProviderInternal value={value}>{children}</ThemeProviderInternal>;
}

export { useTheme };

