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
      className="fixed bottom-0 left-0 right-0 z-50 block sm:hidden bg-white/80 dark:bg-slate-900/85 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_-10px_30px_rgba(0,0,0,0.45)] bottom-nav-safe"
      aria-label="Điều hướng chính"
    >
      <div className="bottom-nav-content flex items-stretch justify-around w-full px-1 pt-1.5 pb-1">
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
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[52px] rounded-xl transition-colors active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {/* Active background pill */}
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-active"
                  className="absolute inset-x-1 inset-y-0.5 bg-blue-50 dark:bg-blue-500/15 rounded-xl -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}

              {/* Icon */}
              <div className="relative">
                <Icon
                  className={`h-5 w-5 transition-colors ${
                    isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"
                  }`}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                {/* New feature dot */}
                {showNew && <NewDot className="-top-1 -right-1" />}
                {/* Active dot indicator */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-dot"
                    className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full"
                    transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
                  />
                )}
              </div>

              {/* Label */}
              <span
                className={`text-[10px] font-bold leading-none tracking-tight transition-colors ${
                  isActive ? "text-blue-700 dark:text-blue-300" : "text-slate-400 dark:text-slate-500"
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
