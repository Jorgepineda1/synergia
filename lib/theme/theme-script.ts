import { THEME_STORAGE_KEY } from "@/lib/theme/constants";

export const themeScript = `(function() {
  const storageKey = "${THEME_STORAGE_KEY}";
  const root = document.documentElement;
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  let storedTheme = "system";

  try {
    storedTheme = window.localStorage.getItem(storageKey) || "system";
  } catch {}

  const resolvedTheme = storedTheme === "system"
    ? (systemDark ? "dark" : "light")
    : storedTheme;

  root.classList.toggle("dark", resolvedTheme === "dark");
  root.dataset.theme = resolvedTheme;
  root.style.colorScheme = resolvedTheme;
})();`;

