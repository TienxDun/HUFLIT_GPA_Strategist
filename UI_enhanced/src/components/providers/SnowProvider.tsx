"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SnowfallOverlay } from "@/components/layout/SnowfallOverlay";
import { RealisticChristmasTree } from "@/components/layout/RealisticChristmasTree";
import {
  DEFAULT_SNOW_ENABLED,
  parseSnowPreference,
  SNOW_STORAGE_KEY,
} from "@/lib/snow";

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

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(SNOW_STORAGE_KEY);
    } catch {
      stored = null;
    }
    setSnowEnabledState(parseSnowPreference(stored));
    setMounted(true);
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
          <RealisticChristmasTree />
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
