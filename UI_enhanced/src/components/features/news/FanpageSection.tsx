"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { type FanpageItem } from "@/lib/api/news";
import { cn } from "@/lib/utils";

import { FANPAGE_CATEGORIES } from "./news-constants";
import { type CategoryMap, type FanpageCategory } from "./news-types";
import { CategoryFilters } from "./CategoryFilters";
import { EmptyState } from "./EmptyState";
import { FANPAGE_CATEGORY_UI, FANPAGE_PRIORITY_ORDER, FanpageCard } from "./FanpageCard";
import { SearchField } from "./SearchField";
import { SectionLoadingSkeleton } from "./SectionLoadingSkeleton";
import { SectionTitle } from "./SectionTitle";

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -50 : 50,
    opacity: 0,
  }),
};

const ORDERED_FANPAGE_CATEGORIES = FANPAGE_PRIORITY_ORDER.reduce((acc, key) => {
  acc[key] = FANPAGE_CATEGORIES[key];
  return acc;
}, {} as CategoryMap<FanpageCategory>);

function resolvePrimaryCategory(categories: FanpageCategory[]): FanpageCategory {
  for (const key of FANPAGE_PRIORITY_ORDER) {
    if (categories.includes(key)) return key;
  }
  return "other";
}

export function FanpageSection({
  activeCategory,
  counts,
  filteredFanpages,
  isLoading,
  items,
  layout = "sidebar",
  search,
  onAdd,
  onCategoryChange,
  onManage,
  onRefresh,
  onSearchChange,
}: {
  activeCategory: string;
  counts: Record<string, number>;
  filteredFanpages: FanpageItem[];
  isLoading: boolean;
  items: FanpageItem[];
  layout?: "sidebar" | "grid";
  search: string;
  onAdd: () => void;
  onCategoryChange: (category: string) => void;
  onManage: () => void;
  onRefresh: () => void;
  onSearchChange: (value: string) => void;
}) {
  const isGridLayout = layout === "grid";
  const [direction, setDirection] = useState(0);
  const categories = ["all", ...FANPAGE_PRIORITY_ORDER];
  const isDragging = useRef(false);

  const trimmedSearch = search.trim();

  const groupedFanpages = useMemo(() => {
    if (activeCategory !== "all") {
      const catKey = activeCategory as FanpageCategory;
      return filteredFanpages.length > 0
        ? [{ key: catKey, pages: filteredFanpages }]
        : [];
    }

    const map = new Map<FanpageCategory, FanpageItem[]>();
    for (const key of FANPAGE_PRIORITY_ORDER) {
      map.set(key, []);
    }
    for (const page of filteredFanpages) {
      const primary = resolvePrimaryCategory(page.category);
      map.get(primary)?.push(page);
    }
    return FANPAGE_PRIORITY_ORDER.map((key) => ({
      key,
      pages: map.get(key) ?? [],
    })).filter((group) => group.pages.length > 0);
  }, [activeCategory, filteredFanpages]);

  const handleCategoryChange = (newCategory: string) => {
    const currentIndex = categories.indexOf(activeCategory);
    const newIndex = categories.indexOf(newCategory);
    if (currentIndex !== -1 && newIndex !== -1) {
      setDirection(newIndex > currentIndex ? 1 : -1);
    }
    onCategoryChange(newCategory);
  };

  const handleSwipeLeft = () => {
    const currentIndex = categories.indexOf(activeCategory);
    if (currentIndex < categories.length - 1) {
      handleCategoryChange(categories[currentIndex + 1]);
    }
  };

  const handleSwipeRight = () => {
    const currentIndex = categories.indexOf(activeCategory);
    if (currentIndex > 0) {
      handleCategoryChange(categories[currentIndex - 1]);
    }
  };

  const handleCaptureClick = (e: React.MouseEvent) => {
    if (isDragging.current) {
      e.stopPropagation();
      e.preventDefault();
      setTimeout(() => {
        isDragging.current = false;
      }, 50);
    }
  };

  return (
    <section
      className={cn(
        "space-y-3",
        !isGridLayout && "lg:sticky lg:top-24 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-5"
      )}
      aria-labelledby="fanpage-section-title"
    >
      <SectionTitle
        id="fanpage-section-title"
        title="Kênh thông tin HUFLIT"
        description="Danh bạ Fanpage chính thức của Trường, Khoa, Đoàn – Hội & CLB"
        actionLabel="Thêm kênh thông tin"
        onAdd={onAdd}
        onEditAll={onManage}
        editAllLabel="Quản lý kênh thông tin"
      />
      <SearchField
        label="Tìm kiếm kênh thông tin"
        placeholder="Tìm kiếm kênh thông tin..."
        value={search}
        onChange={onSearchChange}
      />
      <div className="relative">
        <CategoryFilters
          active={activeCategory}
          categories={ORDERED_FANPAGE_CATEGORIES}
          counts={counts}
          onChange={handleCategoryChange}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-50/95 via-slate-50/70 dark:from-background dark:via-background/70 to-transparent"
        />
      </div>

      {isGridLayout && trimmedSearch && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-card/80 px-3 py-1.5 text-[11px] text-slate-600 dark:text-slate-300">
          <span>
            Tìm thấy <strong className="text-slate-900 dark:text-slate-100">{filteredFanpages.length}</strong> kênh cho{" "}
            <strong className="text-blue-700 dark:text-blue-400">&ldquo;{trimmedSearch}&rdquo;</strong>
          </span>
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
          >
            <X className="h-3 w-3" />
            Xóa tìm
          </button>
        </div>
      )}

      {isLoading && items.length === 0 ? (
        <SectionLoadingSkeleton compact={!isGridLayout} />
      ) : filteredFanpages.length === 0 ? (
        <EmptyState
          compact={!isGridLayout}
          title="Không tìm thấy kênh nào"
          description="Hãy thử tìm kiếm với từ khóa khác hoặc đổi danh mục."
          onRefresh={onRefresh}
        />
      ) : isGridLayout ? (
        trimmedSearch ? (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredFanpages.map((page) => (
              <FanpageCard key={page.id} page={page} variant="standalone" showCategoryBadges />
            ))}
          </div>
        ) : (
          <div className="space-y-4 pt-0.5">
            {groupedFanpages.map((group) => {
              const ui = FANPAGE_CATEGORY_UI[group.key] || FANPAGE_CATEGORY_UI.other;
              const GroupIcon = ui.icon;

              return (
                <div
                  key={group.key}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-sm dark:shadow-none"
                >
                  <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 px-3.5 py-2.5 sm:px-4">
                    <div
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1",
                        ui.iconClass
                      )}
                    >
                      <GroupIcon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="truncate text-xs font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-[13px]">
                          {ui.groupLabel}
                        </h4>
                        <span className="rounded-full bg-white dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 ring-1 ring-slate-200/70 dark:ring-slate-700">
                          {group.pages.length}
                        </span>
                      </div>
                      <p className="truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        {ui.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-800 md:-mb-px md:grid-cols-2 md:divide-y-0 md:[&>*]:border-b md:[&>*]:border-slate-100 dark:md:[&>*]:border-slate-800 md:[&>*:nth-child(odd)]:border-r">
                    {group.pages.map((page) => (
                      <FanpageCard
                        key={page.id}
                        page={page}
                        variant="grouped"
                        showCategoryBadges={false}
                        displayCategory={group.key}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="overflow-hidden pr-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeCategory}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "tween", ease: "easeInOut", duration: 0.22 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.15}
              onDragStart={() => {
                isDragging.current = true;
              }}
              onDragEnd={(_event, info) => {
                const swipeThreshold = 60;
                if (info.offset.x < -swipeThreshold) {
                  handleSwipeLeft();
                } else if (info.offset.x > swipeThreshold) {
                  handleSwipeRight();
                }
                setTimeout(() => {
                  isDragging.current = false;
                }, 50);
              }}
              onClickCapture={handleCaptureClick}
              className="max-h-[560px] space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent cursor-grab active:cursor-grabbing touch-pan-y"
            >
              {filteredFanpages.map((page) => (
                <FanpageCard key={page.id} page={page} variant="standalone" />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
