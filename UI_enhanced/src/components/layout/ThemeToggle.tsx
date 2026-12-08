"use client";

import { memo, useCallback, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    finished?: Promise<unknown>;
  } | undefined;
};

// A skipped transition settles before the one that replaced it, so count
// overlapping switches and only re-enable transitions when all are done.
let activeThemeSwitches = 0;

export const ThemeToggle = memo(() => {
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const isDark = mounted && resolvedTheme === "dark";

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const doc = document as ViewTransitionDocument;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (!doc.startViewTransition || reduceMotion) {
        toggleTheme();
        return;
      }

      // Keyboard activation reports 0,0; reveal from the button center instead.
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX;
      const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY;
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
          flushSync(toggleTheme);
        });
      } catch {
        endTransitioning();
        toggleTheme();
        return;
      }
      transition?.finished?.then(endTransitioning, endTransitioning);
    },
    [toggleTheme]
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={
        isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
      }
      title={isDark ? "Giao diện tối (nhấn để chuyển sáng)" : "Giao diện sáng (nhấn để chuyển tối)"}
      className="relative flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-slate-100/80 text-slate-600 transition-all hover:bg-slate-200/70 hover:text-slate-900 active:scale-90 cursor-pointer dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700/80 dark:hover:text-amber-300"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-300" strokeWidth={2.2} />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300" strokeWidth={2.2} />
      )}
    </button>
  );
});

ThemeToggle.displayName = "ThemeToggle";
