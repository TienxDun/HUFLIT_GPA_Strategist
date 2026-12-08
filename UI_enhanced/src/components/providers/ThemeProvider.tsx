"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { Toaster } from "sonner";
import { isNativeAndroid } from "@/lib/capacitor";
import {
  normalizeThemeMode,
  resolveTheme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemeMode,
} from "@/lib/theme";

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// A layout effect commits the theme class while a caller's flushSync runs, so a
// wrapping document.startViewTransition captures the DOM already in the new theme.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function applyDocumentTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", THEME_COLORS[resolved]);
  }
}

async function syncNativeStatusBar(resolved: ResolvedTheme) {
  if (!isNativeAndroid()) return;
  try {
    const { StatusBar, Style } = await import("@capacitor/status-bar");
    await StatusBar.setStyle({
      style: resolved === "dark" ? Style.Dark : Style.Light,
    });
    await StatusBar.setBackgroundColor({
      color: resolved === "dark" ? THEME_COLORS.dark : "#ffffff",
    });
  } catch {
    // Ignore when StatusBar plugin is unavailable on older webviews
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("system");
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    let storedTheme: ThemeMode = "system";
    try {
      storedTheme = normalizeThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      storedTheme = "system";
    }

    setThemeState(storedTheme);
    setSystemPrefersDark(mediaQuery.matches);
    setMounted(true);

    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);

  const resolvedTheme = useMemo(
    () => resolveTheme(theme, systemPrefersDark),
    [theme, systemPrefersDark]
  );

  useIsomorphicLayoutEffect(() => {
    if (!mounted) return;
    applyDocumentTheme(resolvedTheme);
    void syncNativeStatusBar(resolvedTheme);
  }, [mounted, resolvedTheme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    const normalized = normalizeThemeMode(nextTheme);
    setThemeState(normalized);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      mounted,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme, mounted]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <Toaster
        theme={resolvedTheme}
        position="top-right"
        duration={3000}
        offset={24}
      />
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
