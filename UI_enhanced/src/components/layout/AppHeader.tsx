"use client";

import { GraduationCap, Calculator, Target, BookOpen, Newspaper, BarChart3, LibraryBig, type LucideIcon } from "lucide-react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { memo } from "react";
import { AuthorInfoDialog } from "./AuthorInfoDialog";
import { NewDot } from "./NewFeatureBadge";
import { consumeNewFeature, useIsFeatureNew } from "@/hooks/useWhatsNew";
import type { NewFeatureKey } from "@/constants/whats-new";
import Image from "next/image";
import { motion } from "framer-motion";

interface HeaderTab {
  value: string;
  icon: LucideIcon;
  label: string;
  newFeature?: NewFeatureKey;
}

const HEADER_TABS: HeaderTab[] = [
  { value: "manual", icon: Calculator, label: "Nhập điểm" },
  { value: "roadmap", icon: Target, label: "Lộ trình" },
  { value: "subject", icon: BookOpen, label: "Môn lẻ" },
  { value: "scale", icon: BarChart3, label: "Thang điểm" },
  { value: "curriculum", icon: LibraryBig, label: "CTĐT", newFeature: "curriculum" },
  { value: "news", icon: Newspaper, label: "Tin tức", newFeature: "handbook" },
];

interface AppHeaderProps {
  activeTab: string;
  onTabChange?: (tab: string) => void;
}

export const AppHeader = memo(({ activeTab, onTabChange }: AppHeaderProps) => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const avatarSrc = `${basePath}/ava.jpg`;
  const isCurriculumNew = useIsFeatureNew("curriculum");
  const isHandbookNew = useIsFeatureNew("handbook");
  const isDarkModeNew = useIsFeatureNew("darkMode");
  const newFeatureState: Record<NewFeatureKey, boolean> = {
    curriculum: isCurriculumNew,
    handbook: isHandbookNew,
    darkMode: isDarkModeNew,
  };

  return (
    <header className="sticky top-safe-sticky z-50 w-full px-3 sm:px-6 mb-4">
      <div className="max-w-[1074px] mx-auto h-13 flex items-center justify-between px-3 bg-white/90 dark:bg-slate-900/85 backdrop-blur-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-[0_12px_40px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)] rounded-full transition-all duration-500 ring-1 ring-white/50 dark:ring-white/5">
        
        {/* Logo Section */}
        <div 
          onClick={() => onTabChange?.("manual")}
          className="flex items-center gap-2.5 pl-1 group cursor-pointer shrink-0 active:scale-95 transition-transform min-w-[44px] min-h-[44px] justify-center sm:justify-start"
          role="button"
          aria-label="Về trang chủ Nhập điểm"
        >
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-1.5 rounded-full shadow-[0_2px_10px_rgba(37,99,235,0.3)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
            <GraduationCap className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-black text-[14px] tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent hidden md:block">HUFLIT</span>
        </div>

        {/* Nav Menu (Floating Pill Tabs) — Hidden on mobile, Bottom Nav handles it */}
        <div className="hidden sm:flex flex-1 items-center justify-center h-full px-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <TabsList className="flex items-center h-9 gap-1 sm:gap-1.5 border-none p-1 bg-transparent rounded-full relative">
            {HEADER_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              const newFeature = tab.newFeature;
              const showNew = newFeature ? newFeatureState[newFeature] : false;

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  onClick={newFeature ? () => consumeNewFeature(newFeature) : undefined}
                  aria-label={`Chuyển sang tab ${tab.label}${showNew ? " (tính năng mới)" : ""}`}
                  className="h-7 sm:h-8 relative rounded-full border-0 px-4 sm:px-6 py-0 text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400 transition-colors focus-visible:ring-0 flex items-center justify-center group shadow-none 
                    hover:text-blue-600/80 dark:hover:text-blue-300 data-active:text-blue-700 dark:data-active:text-blue-300 tracking-tight z-10 bg-transparent"
                >
                  {showNew && <NewDot className="-top-0.5 -right-0.5" />}
                  {/* Hover effect for inactive tabs */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-slate-100/0 group-hover:bg-slate-100/50 dark:group-hover:bg-slate-800/60 rounded-full transition-colors -z-10" />
                  )}

                  {/* Active Background (Magic Pill) */}
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill"
                      className="absolute inset-0 bg-blue-50 dark:bg-blue-500/15 border-0 rounded-full -z-10 shadow-sm dark:shadow-none"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}

                  <span className="whitespace-nowrap relative z-20 transition-transform group-active:scale-95 tracking-tight">
                    {tab.label}
                  </span>
                  
                  {/* Active Underline Indicator (Animated) */}
                  {isActive && (
                    <motion.div 
                      layoutId="active-underline"
                      className="absolute inset-x-0 bottom-[4px] flex justify-center z-20"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    >
                      <div className="w-6 h-[2px] bg-blue-600 dark:bg-blue-400 rounded-full opacity-80" />
                    </motion.div>
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Mobile Brand Centerpiece */}
        <div className="flex sm:hidden flex-1 flex-col items-center justify-center leading-none select-none pointer-events-none">
          <span className="font-black text-[12px] tracking-[0.4em] text-blue-600 dark:text-blue-400 translate-x-[0.2em] drop-shadow-sm">HUFLIT</span>
          <span className="text-[7px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mt-0.5 translate-x-[0.1em]">Strategist</span>
        </div>

        {/* Action Section */}
        <div className="flex items-center gap-2 pr-0.5 shrink-0">
          <AuthorInfoDialog>
            <button 
              className="relative w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 p-[1px] shadow-sm active:scale-90 transition-transform cursor-pointer overflow-visible border-none outline-none"
              aria-label="Thông tin tác giả"
            >
              {isDarkModeNew && <NewDot className="-top-0.5 -right-0.5" />}
              <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden relative">
                <Image 
                  src={avatarSrc}
                  alt="TienxDun" 
                  fill 
                  className="object-cover"
                />
              </div>
            </button>
          </AuthorInfoDialog>
        </div>

      </div>
    </header>
  );
});

AppHeader.displayName = "AppHeader";
