export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "huflit-theme";
export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: "#f8fafc",
  dark: "#0B1120",
};

/**
 * Validates and normalizes an unknown value into a valid ThemeMode.
 */
export function normalizeThemeMode(value: unknown): ThemeMode {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }
  return "system";
}

/**
 * Resolves a ThemeMode into the concrete light/dark theme.
 */
export function resolveTheme(
  mode: ThemeMode,
  systemPrefersDark: boolean
): ResolvedTheme {
  if (mode === "light" || mode === "dark") {
    return mode;
  }
  return systemPrefersDark ? "dark" : "light";
}

/**
 * Inline head script to apply the persisted/system theme before first paint (prevents FOUC).
 */
export function getThemeInitScript(): string {
  return `(function(){try{var k="${THEME_STORAGE_KEY}";var s=localStorage.getItem(k);var m=s==="light"||s==="dark"||s==="system"?s:"system";var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var r=m==="system"?(d?"dark":"light"):m;var el=document.documentElement;if(r==="dark"){el.classList.add("dark");}else{el.classList.remove("dark");}el.style.colorScheme=r;}catch(e){}})();`;
}
