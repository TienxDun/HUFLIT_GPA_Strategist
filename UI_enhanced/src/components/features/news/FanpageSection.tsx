"use client";

import { type ReactNode, useMemo } from "react";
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
  search,
  adminSlot,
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
  search: string;
  adminSlot?: ReactNode;
  onAdd?: () => void;
  onCategoryChange: (category: string) => void;
  onManage?: () => void;
  onRefresh: () => void;
  onSearchChange: (value: string) => void;
}) {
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

  return (
    <section className="space-y-3" aria-labelledby="fanpage-section-title">
      <SectionTitle
        id="fanpage-section-title"
        title="Kênh thông tin HUFLIT"
        description="Danh bạ Fanpage chính thức của Trường, Khoa, Đoàn – Hội & CLB"
        actionLabel="Thêm kênh thông tin"
        trailing={adminSlot}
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
          onChange={onCategoryChange}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-50/95 via-slate-50/70 dark:from-background dark:via-background/70 to-transparent"
        />
      </div>

      {trimmedSearch && (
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
        <SectionLoadingSkeleton />
      ) : filteredFanpages.length === 0 ? (
        <EmptyState
          title="Không tìm thấy kênh nào"
          description="Hãy thử tìm kiếm với từ khóa khác hoặc đổi danh mục."
          onRefresh={onRefresh}
        />
      ) : trimmedSearch ? (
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
      )}
    </section>
  );
}
