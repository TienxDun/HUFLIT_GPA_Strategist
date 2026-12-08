"use client";

import { useCallback } from "react";
import { flushSync } from "react-dom";

import { useTheme } from "@/components/providers/ThemeProvider";
import type { ResolvedTheme } from "@/lib/theme";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    finished?: Promise<unknown>;
  } | undefined;
};

export type ThemeRevealOrigin = { x: number; y: number };

// A skipped transition settles before the one that replaced it, so count
// overlapping switches and only re-enable transitions when all are done.
let activeThemeSwitches = 0;

export function useThemeTransition() {
  const { setTheme } = useTheme();

  return useCallback(
    (next: ResolvedTheme, origin?: ThemeRevealOrigin) => {
      const doc = document as ViewTransitionDocument;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!doc.startViewTransition || reduceMotion) {
        setTheme(next);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const root = document.documentElement;
      root.style.setProperty("--theme-reveal-x", `${x}px`);
      root.style.setProperty("--theme-reveal-y", `${y}px`);
      root.style.setProperty("--theme-reveal-r", `${radius}px`);

      // Hundreds of element-level color transitions firing at once is what
      // makes the reveal stutter on dense tabs; the live DOM sits under the
      // snapshots, so they can change instantly for the duration.
      activeThemeSwitches += 1;
      root.classList.add("theme-transitioning");
      let settled = false;
      const endTransitioning = () => {
        if (settled) return;
        settled = true;
        activeThemeSwitches = Math.max(0, activeThemeSwitches - 1);
        if (activeThemeSwitches === 0) {
          root.classList.remove("theme-transitioning");
        }
      };
      window.setTimeout(endTransitioning, 1500);

      let transition: ReturnType<NonNullable<ViewTransitionDocument["startViewTransition"]>>;
      try {
        transition = doc.startViewTransition(() => {
          flushSync(() => setTheme(next));
        });
      } catch {
        endTransitioning();
        setTheme(next);
        return;
      }
      transition?.finished?.then(endTransitioning, endTransitioning);
    },
    [setTheme]
  );
}
