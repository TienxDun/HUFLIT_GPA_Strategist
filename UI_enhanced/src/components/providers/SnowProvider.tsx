"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_SNOW_ENABLED,
  parseSnowPreference,
  SNOW_STORAGE_KEY,
} from "@/lib/snow";

const SnowfallOverlay = dynamic(
  () =>
    import("@/components/layout/SnowfallOverlay").then(
      (mod) => mod.SnowfallOverlay
    ),
  { ssr: false }
);

const RealisticChristmasTree = dynamic(
  () =>
    import("@/components/layout/RealisticChristmasTree").then(
      (mod) => mod.RealisticChristmasTree
    ),
  { ssr: false }
);

interface SnowContextValue {
  snowEnabled: boolean;
  setSnowEnabled: (enabled: boolean) => void;
  toggleSnow: () => void;
  mounted: boolean;
}

const SnowContext = createContext<SnowContextValue | undefined>(undefined);

export function SnowProvider({ children }: { children: React.ReactNode }) {
  const [snowEnabled, setSnowEnabledState] = useState<boolean>(
    DEFAULT_SNOW_ENABLED
  );
  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(SNOW_STORAGE_KEY);
    } catch {
      stored = null;
    }
    setSnowEnabledState(parseSnowPreference(stored));
    setMounted(true);

    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mediaQuery.matches);
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };
    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
    };
  }, []);

  const setSnowEnabled = useCallback((enabled: boolean) => {
    setSnowEnabledState(enabled);
    try {
      localStorage.setItem(SNOW_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, []);

  const toggleSnow = useCallback(() => {
    setSnowEnabled(!snowEnabled);
  }, [snowEnabled, setSnowEnabled]);

  const value = useMemo(
    () => ({
      snowEnabled,
      setSnowEnabled,
      toggleSnow,
      mounted,
    }),
    [snowEnabled, setSnowEnabled, toggleSnow, mounted]
  );

  return (
    <SnowContext.Provider value={value}>
      {children}
      {mounted && snowEnabled && (
        <>
          <SnowfallOverlay />
          {isDesktop && <RealisticChristmasTree />}
        </>
      )}
    </SnowContext.Provider>
  );
}

export function useSnow(): SnowContextValue {
  const ctx = useContext(SnowContext);
  if (!ctx) {
    throw new Error("useSnow must be used within a SnowProvider");
  }
  return ctx;
}
