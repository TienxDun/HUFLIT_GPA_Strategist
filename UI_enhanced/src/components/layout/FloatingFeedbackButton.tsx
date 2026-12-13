"use client";

import { memo, useEffect, useState } from "react";
import { ChevronRight, Lightbulb } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useFeedbackDialog } from "@/components/providers/FeedbackProvider";

const SCROLL_THRESHOLD_PX = 400;

export const FloatingFeedbackButton = memo(() => {
  const { openFeedback } = useFeedbackDialog();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{ y: isScrolled ? -62 : 0 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.1 }
          : { type: "spring", stiffness: 380, damping: 28 }
      }
      className="fixed bottom-10 right-10 z-40 hidden lg:flex items-center"
    >
      <motion.button
        type="button"
        onClick={openFeedback}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
        onFocus={() => setIsExpanded(true)}
        onBlur={() => setIsExpanded(false)}
        aria-label="Mở hộp thoại góp ý tính năng và cộng đồng"
        title="Góp ý tính năng hoặc báo lỗi"
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24, scale: 0.72, filter: "blur(6px)" }
        }
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.15 }
            : {
                type: "spring",
                stiffness: 320,
                damping: 22,
                mass: 0.85,
                delay: 0.35,
              }
        }
        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
        className="relative group inline-flex h-12 items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white border-2 border-white/20 dark:border-slate-700/60 shadow-lg shadow-emerald-500/30 dark:shadow-emerald-950/50 hover:-translate-y-0.5 transition-[background-color,box-shadow,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        {/* Status dot */}
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 z-20 h-3 w-3 rounded-full bg-emerald-300 ring-2 ring-white dark:ring-slate-900 animate-pulse motion-reduce:animate-none"
        />

        {/* Subtle shimmer sheen sweep on hover/focus */}
        {!shouldReduceMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <motion.span
              initial={false}
              animate={{
                x: isExpanded ? "220%" : "-120%",
              }}
              transition={
                isExpanded
                  ? { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0 }
              }
              className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
          </span>
        )}

        {/* Icon Slot */}
        <motion.span
          initial={false}
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  rotate: isExpanded ? -12 : 0,
                  scale: isExpanded ? 1.06 : 1,
                }
          }
          transition={{ type: "spring", stiffness: 450, damping: 24 }}
          className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center"
        >
          <Lightbulb className="h-5 w-5" strokeWidth={2.25} />
        </motion.span>

        {/* Expandable Label Container */}
        <motion.span
          initial={false}
          animate={{
            width: isExpanded ? "auto" : 0,
            opacity: isExpanded ? 1 : 0,
          }}
          transition={
            shouldReduceMotion
              ? { duration: 0.1 }
              : { type: "spring", stiffness: 420, damping: 30, mass: 0.8 }
          }
          className="relative z-10 flex items-center overflow-hidden"
        >
          <span className="inline-flex items-center gap-1 pr-4 whitespace-nowrap">
            <span className="text-xs font-extrabold tracking-tight text-white">
              Góp ý
            </span>
            <motion.span
              initial={false}
              animate={
                shouldReduceMotion
                  ? undefined
                  : { x: isExpanded ? 0 : -4 }
              }
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="inline-flex items-center"
            >
              <ChevronRight className="h-3.5 w-3.5 text-white/90" />
            </motion.span>
          </span>
        </motion.span>
      </motion.button>
    </motion.div>
  );
});

FloatingFeedbackButton.displayName = "FloatingFeedbackButton";
