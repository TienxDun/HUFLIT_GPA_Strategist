"use client";

import { memo } from "react";
import { Calculator, Target, BookOpen, BarChart3, Newspaper, LibraryBig, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { NewDot } from "./NewFeatureBadge";
import { consumeNewFeature, useIsFeatureNew } from "@/hooks/useWhatsNew";
import type { NewFeatureKey } from "@/constants/whats-new";

interface NavTab {
  value: string;
  icon: LucideIcon;
  label: string;
  newFeature?: NewFeatureKey;
}

const tabs: NavTab[] = [
  { value: "manual", icon: Calculator, label: "Nhập điểm" },
  { value: "roadmap", icon: Target, label: "Lộ trình" },
  { value: "subject", icon: BookOpen, label: "Môn lẻ" },
  { value: "scale", icon: BarChart3, label: "Thang điểm" },
  { value: "curriculum", icon: LibraryBig, label: "CTĐT", newFeature: "curriculum" },
  { value: "news", icon: Newspaper, label: "Tin tức", newFeature: "handbook" },
];

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const BottomNav = memo(({ activeTab, onTabChange }: BottomNavProps) => {
  const isCurriculumNew = useIsFeatureNew("curriculum");
  const isHandbookNew = useIsFeatureNew("handbook");
  const isTabNew = (feature?: NewFeatureKey) =>
    feature === "curriculum" ? isCurriculumNew : feature === "handbook" ? isHandbookNew : false;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 block sm:hidden bottom-nav-safe"
      aria-label="Điều hướng chính"
    >
      <div className="bottom-nav-content relative mx-auto flex items-stretch justify-around w-full max-w-[420px] px-1.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/60 dark:border-slate-800/80 shadow-[0_12px_40px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)] ring-1 ring-white/50 dark:ring-white/5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.value;
          const Icon = tab.icon;
          const newFeature = tab.newFeature;
          const showNew = isTabNew(newFeature);

          return (
            <button
              key={tab.value}
              id={`bottom-nav-${tab.value}`}
              onClick={() => {
                if (newFeature) consumeNewFeature(newFeature);
                onTabChange(tab.value);
              }}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Chuyển sang tab ${tab.label}${showNew ? " (tính năng mới)" : ""}`}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[52px] rounded-full transition-colors active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {/* Spotlight indicator (lamp bar + beam) */}
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-spotlight"
                  className="pointer-events-none absolute inset-0 -z-10"
                  transition={{ type: "spring", bounce: 0.16, duration: 0.55 }}
                >
                  <div
                    className="absolute inset-x-1 top-px bottom-0 bg-gradient-to-b from-blue-500/30 via-blue-500/10 to-transparent dark:from-blue-400/35 dark:via-blue-400/10"
                    style={{ clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)" }}
                  />
                  <div className="absolute left-1/2 top-0 h-[3px] w-6 -translate-x-1/2 rounded-full bg-blue-600 shadow-[0_0_10px_2px_rgba(37,99,235,0.45)] dark:bg-blue-300 dark:shadow-[0_0_10px_2px_rgba(96,165,250,0.55)]" />
                </motion.div>
              )}

              {/* Icon */}
              <div
                className={`relative z-10 transition-transform duration-200 ease-out ${
                  isActive ? "-translate-y-[5px]" : "translate-y-0"
                }`}
              >
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive ? "text-blue-600 dark:text-blue-300" : "text-slate-400 dark:text-slate-500"
                  }`}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                {/* New feature dot */}
                {showNew && <NewDot className="-top-1 -right-1" />}
              </div>

              {/* Label */}
              <span
                aria-hidden={!isActive}
                className={`pointer-events-none absolute bottom-[7px] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold leading-none tracking-tight transition-[color,opacity] duration-200 ${
                  isActive
                    ? "text-blue-700 opacity-100 dark:text-blue-300"
                    : "text-slate-400 opacity-0 dark:text-slate-500"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});

BottomNav.displayName = "BottomNav";
