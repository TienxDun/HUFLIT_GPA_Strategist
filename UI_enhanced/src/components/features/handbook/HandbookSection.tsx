"use client";

import { useEffect, useMemo, useState } from "react";
import { Bookmark, BookOpenCheck, ChevronsDownUp, ChevronsUpDown, ExternalLink, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  countHandbookByCategory,
  filterHandbookEntries,
  HANDBOOK_CATEGORIES,
  HANDBOOK_ENTRIES,
  HANDBOOK_SOURCE_URL,
  type HandbookCategoryKey,
  type HandbookEntry,
} from "@/constants/handbook";
import { cn } from "@/lib/utils";

import { CategoryFilters } from "../news/CategoryFilters";
import { EmptyState } from "../news/EmptyState";
import { SearchField } from "../news/SearchField";
import { openExternalUrl } from "../news/news-utils";
import { HandbookAccordionItem } from "./HandbookAccordionItem";
import { HANDBOOK_CATEGORY_UI } from "./handbook-ui-config";

const BOOKMARKS_STORAGE_KEY = "huflit_handbook_bookmarks";
const SEARCH_DEBOUNCE_MS = 280;
const CATEGORY_KEYS = Object.keys(HANDBOOK_CATEGORIES) as HandbookCategoryKey[];

function HandbookSearchSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tìm kiếm trong sổ tay"
      className="space-y-2.5 animate-pulse motion-reduce:animate-none"
    >
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-slate-200/75 dark:border-slate-800 bg-white dark:bg-card px-3.5 py-3 sm:px-4"
        >
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-20 rounded-full bg-slate-100 dark:bg-slate-800" />
              <div
                className={cn(
                  "h-4 rounded-md bg-slate-200/80 dark:bg-slate-700/80",
                  idx === 0 ? "w-3/4" : idx === 1 ? "w-2/3" : "w-4/5"
                )}
              />
              <div className="h-3 w-11/12 rounded-md bg-slate-100 dark:bg-slate-800" />
              <div className="mt-1.5 rounded-lg border border-amber-200/40 dark:border-amber-500/15 bg-amber-50/40 dark:bg-amber-500/5 px-2.5 py-2">
                <div className="h-2.5 w-5/6 rounded bg-amber-200/50 dark:bg-amber-500/20" />
              </div>
            </div>
            <div className="mt-0.5 flex shrink-0 items-center gap-1">
              <div className="h-7 w-14 rounded-full bg-amber-100/70 dark:bg-amber-500/15" />
              <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-800" />
              <div className="h-7 w-7 rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Pin the toggled item's top edge while its panel height animates (~150ms).
// The browser's scroll anchoring otherwise latches onto a node below the
// panel and drags the viewport along with the growing height.
const PIN_WINDOW_MS = 260;

function pinItemTop(id: string, top: number) {
  const startedAt = performance.now();
  const step = () => {
    const el = document.getElementById(`handbook-item-${id}`);
    const scroller = document.scrollingElement;
    if (el && scroller) {
      const delta = el.getBoundingClientRect().top - top;
      if (Math.abs(delta) > 0.5) {
        scroller.scrollTop += delta;
      }
    }
    if (performance.now() - startedAt < PIN_WINDOW_MS) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

export function HandbookSection() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [collapsedInSearchIds, setCollapsedInSearchIds] = useState<Set<string>>(() => new Set());
  const [openedOnceIds, setOpenedOnceIds] = useState<Set<string>>(() => new Set());
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => new Set());
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const validIds = parsed.filter((id): id is string => typeof id === "string");
        setBookmarkedIds(new Set(validIds));
      }
    } catch {
      // Ignore malformed localStorage entries
    }
  }, []);

  const persistBookmarks = (next: Set<string>) => {
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage quota errors
    }
  };

  useEffect(() => {
    if (!search.trim()) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setCollapsedInSearchIds(new Set());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  const rawTrimmedSearch = search.trim();
  const trimmedSearch = debouncedSearch.trim();
  const isSearching = rawTrimmedSearch.length > 0 && rawTrimmedSearch !== trimmedSearch;

  const categoryCounts = useMemo(() => countHandbookByCategory(HANDBOOK_ENTRIES), []);

  const filteredEntries = useMemo(() => {
    const base = showSavedOnly
      ? HANDBOOK_ENTRIES.filter((entry) => bookmarkedIds.has(entry.id))
      : HANDBOOK_ENTRIES;
    return filterHandbookEntries(base, activeCategory, trimmedSearch);
  }, [activeCategory, bookmarkedIds, showSavedOnly, trimmedSearch]);

  const groupedEntries = useMemo(() => {
    const groups = new Map<HandbookCategoryKey, HandbookEntry[]>();
    for (const key of CATEGORY_KEYS) {
      groups.set(key, []);
    }
    for (const entry of filteredEntries) {
      groups.get(entry.category)?.push(entry);
    }
    return CATEGORY_KEYS.map((key) => ({
      key,
      entries: groups.get(key) ?? [],
    })).filter((group) => group.entries.length > 0);
  }, [filteredEntries]);

  const useUnifiedGroupLayout = !rawTrimmedSearch && !showSavedOnly;
  const isAutoExpandSearch = !isSearching && trimmedSearch.length > 0 && filteredEntries.length <= 3;

  const isEntryOpen = (id: string) =>
    (isAutoExpandSearch && !collapsedInSearchIds.has(id)) || openIds.has(id);

  const openVisibleCount = useMemo(
    () =>
      filteredEntries.filter(
        (entry) => (isAutoExpandSearch && !collapsedInSearchIds.has(entry.id)) || openIds.has(entry.id)
      ).length,
    [collapsedInSearchIds, filteredEntries, isAutoExpandSearch, openIds]
  );

  const canExpandAll = openVisibleCount === 0 && filteredEntries.length > 0 && filteredEntries.length <= 8;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (!value.trim()) {
      setDebouncedSearch("");
      setCollapsedInSearchIds(new Set());
    }
  };

  const markOpenedOnce = (ids: string[]) => {
    setOpenedOnceIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of ids) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const toggleItem = (id: string) => {
    const el = document.getElementById(`handbook-item-${id}`);
    if (el) {
      pinItemTop(id, el.getBoundingClientRect().top);
    }

    const currentlyOpen = isEntryOpen(id);
    if (currentlyOpen) {
      setOpenIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      if (isAutoExpandSearch) {
        setCollapsedInSearchIds((prev) => new Set(prev).add(id));
      }
      return;
    }

    setOpenIds((prev) => new Set(prev).add(id));
    if (isAutoExpandSearch) {
      setCollapsedInSearchIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
    markOpenedOnce([id]);
  };

  const handleCollapseFromBottom = (id: string) => {
    const el = document.getElementById(`handbook-item-${id}`);
    const top = el?.getBoundingClientRect().top ?? null;

    setOpenIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    if (isAutoExpandSearch) {
      setCollapsedInSearchIds((prev) => new Set(prev).add(id));
    }

    if (!el || top === null) return;
    if (top < 84) {
      // Title already scrolled off above: glide back to it instead of pinning.
      window.requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else {
      pinItemTop(id, top);
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      persistBookmarks(next);
      if (next.size === 0) {
        setShowSavedOnly(false);
      }
      return next;
    });
  };

  const handleCollapseAll = () => {
    setOpenIds(new Set());
    if (isAutoExpandSearch) {
      setCollapsedInSearchIds(new Set(filteredEntries.map((entry) => entry.id)));
    }
  };

  const handleExpandAll = () => {
    const ids = filteredEntries.map((entry) => entry.id);
    setOpenIds(new Set(ids));
    setCollapsedInSearchIds(new Set());
    markOpenedOnce(ids);
  };

  const handleResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCollapsedInSearchIds(new Set());
    setActiveCategory("all");
    setShowSavedOnly(false);
  };

  return (
    <section className="space-y-2.5" aria-labelledby="handbook-section-title">
      <div className="flex items-start justify-between border-b border-slate-100/80 dark:border-slate-800 pb-2">
        <div className="min-w-0 flex-1">
          <h3 id="handbook-section-title" className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
            Sổ tay Sinh viên HUFLIT 2026
          </h3>
          <p className="truncate text-[10px] font-medium leading-relaxed text-slate-400 dark:text-slate-500">
            Quy chế đào tạo, học bổng, sơ đồ phòng học &amp; tiện ích sinh viên
          </p>
        </div>

        <div className="ml-2 flex shrink-0 items-center gap-1.5 pt-0.5">
          {bookmarkedIds.size > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSavedOnly((prev) => !prev)}
              aria-pressed={showSavedOnly}
              aria-label="Lọc các mục đã lưu"
              className={cn(
                "h-8 gap-1 rounded-lg px-2 text-xs font-semibold transition-all cursor-pointer sm:px-2.5",
                showSavedOnly
                  ? "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                  : "border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              )}
            >
              <Bookmark
                className={cn(
                  "h-3.5 w-3.5",
                  showSavedOnly ? "fill-amber-500 text-amber-600 dark:text-amber-400" : "text-amber-500 dark:text-amber-400"
                )}
              />
              <span className="hidden sm:inline">Đã lưu</span>
              <span className="rounded-full bg-amber-100/90 dark:bg-amber-500/20 px-1.5 py-0 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                {bookmarkedIds.size}
              </span>
            </Button>
          )}

          {!isSearching && openVisibleCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCollapseAll}
              aria-label={`Thu gọn ${openVisibleCount} mục đang mở`}
              className="h-8 gap-1 rounded-lg border-slate-200/80 dark:border-slate-700 px-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer sm:px-2.5"
            >
              <ChevronsDownUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Thu gọn ({openVisibleCount})</span>
            </Button>
          ) : !isSearching && canExpandAll ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExpandAll}
              aria-label="Mở tất cả các mục đang hiển thị"
              className="h-8 gap-1 rounded-lg border-slate-200/80 dark:border-slate-700 px-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer sm:px-2.5"
            >
              <ChevronsUpDown className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Mở tất cả</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openExternalUrl(HANDBOOK_SOURCE_URL)}
            aria-label="Mở bản gốc Sổ tay Sinh viên HUFLIT 2026"
            className="h-8 gap-1 rounded-lg border-slate-200/80 dark:border-slate-700 px-2 text-xs font-semibold text-blue-600 dark:text-blue-400 transition-all hover:border-blue-200 dark:hover:border-blue-500/40 hover:bg-blue-50/50 dark:hover:bg-blue-500/15 cursor-pointer sm:px-2.5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="sm:hidden">Gốc</span>
            <span className="hidden sm:inline">Bản gốc</span>
          </Button>
        </div>
      </div>

      <SearchField
        label="Tìm kiếm trong sổ tay sinh viên"
        placeholder="Tìm nhanh: quy chế, giờ 12 tiết, SĐT khoa, học bổng, bãi xe..."
        value={search}
        onChange={handleSearchChange}
      />

      {/* Category filters with right fade mask */}
      <div className="relative">
        <CategoryFilters
          active={activeCategory}
          categories={HANDBOOK_CATEGORIES}
          counts={categoryCounts}
          onChange={setActiveCategory}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-slate-50/95 via-slate-50/70 dark:from-background dark:via-background/70 to-transparent"
        />
      </div>

      {(rawTrimmedSearch || showSavedOnly) && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-card/80 px-3 py-1.5 text-[11px] text-slate-600 dark:text-slate-300">
          {isSearching ? (
            <span className="inline-flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500 animate-pulse motion-reduce:animate-none"
              />
              <span className="truncate">
                Đang tìm kiếm cho{" "}
                <strong className="text-blue-700 dark:text-blue-400">&ldquo;{rawTrimmedSearch}&rdquo;</strong>…
              </span>
            </span>
          ) : (
            <span>
              {showSavedOnly ? "Đang xem mục đã lưu · " : ""}
              Tìm thấy <strong className="text-slate-900 dark:text-slate-100">{filteredEntries.length}</strong> mục
              {trimmedSearch ? (
                <>
                  {" "}
                  cho <strong className="text-blue-700 dark:text-blue-400">&ldquo;{trimmedSearch}&rdquo;</strong>
                </>
              ) : null}
            </span>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
          >
            <X className="h-3 w-3" />
            Xóa lọc
          </button>
        </div>
      )}

      {isSearching ? (
        <HandbookSearchSkeleton />
      ) : filteredEntries.length === 0 ? (
        <EmptyState
          icon={<BookOpenCheck className="mb-3 h-10 w-10 text-slate-300 dark:text-slate-600 opacity-60" />}
          title="Không tìm thấy mục phù hợp"
          description="Thử tìm với từ khóa không dấu (ví dụ: phuc khao, bai xe, hoc bong) hoặc đặt lại bộ lọc."
          onRefresh={handleResetFilters}
        />
      ) : useUnifiedGroupLayout ? (
        <div className="space-y-4 pt-0.5 [overflow-anchor:none]">
          {groupedEntries.map((group) => {
            const categoryUi = HANDBOOK_CATEGORY_UI[group.key];
            const GroupIcon = categoryUi.icon;

            return (
              <div
                key={group.key}
                className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card shadow-sm dark:shadow-none"
              >
                <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 px-3.5 py-2.5 sm:px-4">
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1",
                      categoryUi.iconClass
                    )}
                  >
                    <GroupIcon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-xs font-extrabold tracking-tight text-slate-800 dark:text-slate-100 sm:text-[13px]">
                      {categoryUi.groupTitle}
                    </h4>
                    <p className="truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                      {categoryUi.groupSubtitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 ring-1 ring-slate-200/70 dark:ring-slate-700">
                    {group.entries.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.entries.map((entry) => (
                    <HandbookAccordionItem
                      key={entry.id}
                      entry={entry}
                      variant="grouped"
                      isOpen={openIds.has(entry.id)}
                      hasBeenOpened={openedOnceIds.has(entry.id)}
                      onToggle={() => toggleItem(entry.id)}
                      onCollapseFromBottom={() => handleCollapseFromBottom(entry.id)}
                      showCategoryBadge={false}
                      isBookmarked={bookmarkedIds.has(entry.id)}
                      onToggleBookmark={() => toggleBookmark(entry.id)}
                      highlightQuery={trimmedSearch}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5 [overflow-anchor:none]">
          {filteredEntries.map((entry) => {
            const entryOpen = isEntryOpen(entry.id);
            return (
              <HandbookAccordionItem
                key={entry.id}
                entry={entry}
                variant="standalone"
                isOpen={entryOpen}
                hasBeenOpened={entryOpen || openedOnceIds.has(entry.id)}
                onToggle={() => toggleItem(entry.id)}
                onCollapseFromBottom={() => handleCollapseFromBottom(entry.id)}
                showCategoryBadge
                isBookmarked={bookmarkedIds.has(entry.id)}
                onToggleBookmark={() => toggleBookmark(entry.id)}
                highlightQuery={trimmedSearch}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
