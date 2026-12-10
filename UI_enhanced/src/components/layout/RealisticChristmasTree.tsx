"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { nextLightMode, type TreeLightMode } from "@/lib/christmas-tree";
import { cn } from "@/lib/utils";

interface BokehSpot {
  top: string;
  left: string;
  size: number;
  warmColor: string;
  partyColor: string;
  delay: string;
}

const BOKEH_SPOTS: readonly BokehSpot[] = [
  { top: "7%", left: "50%", size: 36, warmColor: "rgba(254, 240, 138, 0.85)", partyColor: "rgba(250, 204, 21, 0.95)", delay: "0s" },
  { top: "20%", left: "48%", size: 16, warmColor: "rgba(254, 240, 138, 0.85)", partyColor: "rgba(56, 189, 248, 0.95)", delay: "0.4s" },
  { top: "26%", left: "55%", size: 15, warmColor: "rgba(253, 224, 71, 0.82)", partyColor: "rgba(251, 113, 133, 0.95)", delay: "1.1s" },
  { top: "32%", left: "42%", size: 17, warmColor: "rgba(254, 240, 138, 0.84)", partyColor: "rgba(52, 211, 153, 0.95)", delay: "1.7s" },
  { top: "37%", left: "57%", size: 16, warmColor: "rgba(253, 224, 71, 0.82)", partyColor: "rgba(250, 204, 21, 0.95)", delay: "0.7s" },
  { top: "43%", left: "36%", size: 18, warmColor: "rgba(254, 240, 138, 0.85)", partyColor: "rgba(249, 115, 22, 0.95)", delay: "2.1s" },
  { top: "46%", left: "51%", size: 17, warmColor: "rgba(253, 224, 71, 0.84)", partyColor: "rgba(56, 189, 248, 0.95)", delay: "1.3s" },
  { top: "49%", left: "64%", size: 17, warmColor: "rgba(254, 240, 138, 0.82)", partyColor: "rgba(251, 113, 133, 0.95)", delay: "0.2s" },
  { top: "56%", left: "32%", size: 18, warmColor: "rgba(253, 224, 71, 0.85)", partyColor: "rgba(250, 204, 21, 0.95)", delay: "1.8s" },
  { top: "59%", left: "46%", size: 18, warmColor: "rgba(254, 240, 138, 0.84)", partyColor: "rgba(52, 211, 153, 0.95)", delay: "0.9s" },
  { top: "61%", left: "62%", size: 19, warmColor: "rgba(253, 224, 71, 0.82)", partyColor: "rgba(56, 189, 248, 0.95)", delay: "2.4s" },
  { top: "68%", left: "26%", size: 18, warmColor: "rgba(254, 240, 138, 0.82)", partyColor: "rgba(251, 113, 133, 0.95)", delay: "0.6s" },
  { top: "71%", left: "43%", size: 19, warmColor: "rgba(253, 224, 71, 0.85)", partyColor: "rgba(249, 115, 22, 0.95)", delay: "1.5s" },
  { top: "73%", left: "58%", size: 18, warmColor: "rgba(254, 240, 138, 0.84)", partyColor: "rgba(250, 204, 21, 0.95)", delay: "2.0s" },
  { top: "74%", left: "73%", size: 17, warmColor: "rgba(253, 224, 71, 0.82)", partyColor: "rgba(52, 211, 153, 0.95)", delay: "1.0s" },
];

interface AmbientSparkle {
  top: string;
  left: string;
  size: number;
  color: string;
  delay: string;
}

const AMBIENT_SPARKLES: readonly AmbientSparkle[] = [
  { top: "14%", left: "26%", size: 5, color: "#fef08a", delay: "0s" },
  { top: "24%", left: "76%", size: 4, color: "#bae6fd", delay: "0.9s" },
  { top: "42%", left: "16%", size: 4.5, color: "#fef08a", delay: "1.8s" },
  { top: "54%", left: "84%", size: 5, color: "#e0f2fe", delay: "0.4s" },
  { top: "70%", left: "12%", size: 4, color: "#fde047", delay: "2.3s" },
];

interface ConfettiBurstOptions {
  particleCount: number;
  colors: string[];
  spread: number;
  startVelocity: number;
  scalar: number;
  ticks: number;
}

function fireTreeConfetti(
  target: Element,
  { particleCount, colors, spread, startVelocity, scalar, ticks }: ConfettiBurstOptions
) {
  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const rect = target.getBoundingClientRect();
  const originX = (rect.left + rect.width / 2) / window.innerWidth;
  const originY = (rect.top + rect.height / 2) / window.innerHeight;

  void import("canvas-confetti").then(({ default: confetti }) => {
    void confetti({
      particleCount,
      spread,
      startVelocity,
      scalar,
      ticks,
      zIndex: 60,
      disableForReducedMotion: true,
      origin: { x: originX, y: originY },
      colors,
    });
  });
}

function isKeyboardActivate(event: React.KeyboardEvent): boolean {
  return event.key === "Enter" || event.key === " ";
}

export const RealisticChristmasTree = memo(() => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const [lightMode, setLightMode] = useState<TreeLightMode>("warm");
  const [isShaking, setIsShaking] = useState(false);
  const [flashCount, setFlashCount] = useState(0);
  const treeMotionRef = useRef<HTMLDivElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerShake = useCallback(() => {
    const motionEl = treeMotionRef.current;
    if (motionEl && motionEl.classList.contains("xmas-tree-shaking")) {
      motionEl.classList.remove("xmas-tree-shaking");
      void motionEl.offsetWidth;
      motionEl.classList.add("xmas-tree-shaking");
    }

    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setIsShaking(true);
    setFlashCount((count) => count + 1);
    shakeTimerRef.current = window.setTimeout(() => {
      setIsShaking(false);
      shakeTimerRef.current = null;
    }, 540);
  }, []);

  const handleTreeActivate = useCallback(
    (target: Element) => {
      setLightMode((current) => nextLightMode(current));
      triggerShake();
      fireTreeConfetti(target, {
        particleCount: 30,
        colors: ["#ffffff", "#bae6fd", "#fef08a", "#facc15"],
        spread: 75,
        startVelocity: 32,
        scalar: 0.95,
        ticks: 75,
      });
    },
    [triggerShake]
  );

  const handleGiftActivate = useCallback(
    (target: Element) => {
      triggerShake();
      fireTreeConfetti(target, {
        particleCount: 42,
        colors: ["#ef4444", "#facc15", "#38bdf8", "#34d399", "#fb7185", "#ffffff"],
        spread: 85,
        startVelocity: 36,
        scalar: 0.98,
        ticks: 85,
      });
    },
    [triggerShake]
  );

  return (
    <div className="group fixed bottom-1 left-2 xl:left-5 2xl:left-8 z-[45] hidden lg:flex flex-col items-center select-none pointer-events-auto">
      {/* Tactile hover/active wrapper separated from keyframe transform */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Cây thông Noel tương tác — chạm để đổi chế độ đèn"
        onClick={(e) => handleTreeActivate(e.currentTarget)}
        onKeyDown={(e) => {
          if (isKeyboardActivate(e)) {
            e.preventDefault();
            handleTreeActivate(e.currentTarget);
          }
        }}
        className="relative w-[155px] xl:w-[190px] 2xl:w-[215px] cursor-pointer focus:outline-none transition-transform duration-150 hover:scale-[1.04] active:scale-[0.97]"
      >
        {/* Continuous wind-sway / click-shake animation wrapper */}
        <div
          ref={treeMotionRef}
          className={cn(
            "relative w-full",
            isShaking ? "xmas-tree-shaking" : "xmas-tree-swaying"
          )}
        >
          <Image
            src={`${basePath}/images/christmas-tree.webp`}
            alt="Cây thông Noel"
            width={500}
            height={813}
            draggable={false}
            className={cn(
              "block h-auto w-full pointer-events-none transition-[filter] duration-300",
              lightMode === "party"
                ? "drop-shadow-[0_10px_28px_rgba(250,204,21,0.38)]"
                : lightMode === "calm"
                  ? "drop-shadow-[0_10px_18px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_8px_18px_rgba(148,163,184,0.12)]"
                  : "drop-shadow-[0_12px_20px_rgba(15,23,42,0.18)] dark:drop-shadow-[0_10px_28px_rgba(250,204,21,0.2)]"
            )}
          />

          {/* Instant golden sparkle flash on click */}
          {flashCount > 0 && (
            <span
              key={flashCount}
              aria-hidden="true"
              className="xmas-click-flash pointer-events-none absolute inset-[8%] rounded-full mix-blend-screen"
              style={{
                background:
                  "radial-gradient(circle, rgba(254, 240, 138, 0.55) 0%, rgba(250, 204, 21, 0.2) 45%, rgba(255, 255, 255, 0) 72%)",
              }}
            />
          )}

          {/* Floating Ambient Sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {AMBIENT_SPARKLES.map((sparkle, idx) => (
              <span
                key={idx}
                className="xmas-sparkle-float absolute rounded-full"
                style={{
                  top: sparkle.top,
                  left: sparkle.left,
                  width: `${sparkle.size}px`,
                  height: `${sparkle.size}px`,
                  backgroundColor: sparkle.color,
                  boxShadow: `0 0 8px ${sparkle.color}`,
                  animationDelay: sparkle.delay,
                }}
              />
            ))}
          </div>

          {/* Soft Bokeh Fairy Lights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {BOKEH_SPOTS.map((spot, idx) => {
              const glowColor =
                lightMode === "party"
                  ? spot.partyColor
                  : lightMode === "calm"
                    ? "rgba(254, 240, 138, 0.48)"
                    : spot.warmColor;
              const spotSize =
                lightMode === "party" ? Math.round(spot.size * 1.2) : spot.size;

              return (
                <span
                  key={idx}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen transition-[width,height] duration-300",
                    lightMode === "party"
                      ? "xmas-bokeh-party"
                      : lightMode === "calm"
                        ? "xmas-bokeh-calm"
                        : "xmas-bokeh-warm"
                  )}
                  style={{
                    top: spot.top,
                    left: spot.left,
                    width: `${spotSize}px`,
                    height: `${spotSize}px`,
                    background: `radial-gradient(circle, ${glowColor} 0%, rgba(255,255,255,0) 70%)`,
                    animationDelay: lightMode === "calm" ? undefined : spot.delay,
                  }}
                />
              );
            })}
          </div>

          {/* Interactive Gift Boxes Hit Zone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Mở hộp quà Giáng sinh dưới gốc cây"
            onClick={(e) => {
              e.stopPropagation();
              handleGiftActivate(e.currentTarget);
            }}
            onKeyDown={(e) => {
              if (isKeyboardActivate(e)) {
                e.preventDefault();
                e.stopPropagation();
                handleGiftActivate(e.currentTarget);
              }
            }}
            className="absolute bottom-0 left-[14%] right-[14%] h-[20%] cursor-pointer rounded-xl focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
});

RealisticChristmasTree.displayName = "RealisticChristmasTree";
