"use client";

import { useMemo } from "react";
import { Bookmark, ChevronDown, ChevronUp, ExternalLink, Search } from "lucide-react";

import {
  countEntryBodyMatches,
  getEntryMatchSnippet,
  HANDBOOK_CATEGORIES,
  HANDBOOK_SOURCE_URL,
  type HandbookEntry,
} from "@/constants/handbook";
import { cn } from "@/lib/utils";

import { openExternalUrl } from "../news/news-utils";
import { HandbookBlockRenderer } from "./HandbookBlockRenderer";
import { HANDBOOK_CATEGORY_UI } from "./handbook-ui-config";
import { HighlightedText } from "./HighlightedText";

export function HandbookAccordionItem({
  entry,
  isOpen,
  hasBeenOpened = false,
  onToggle,
  onCollapseFromBottom,
  variant = "standalone",
  showCategoryBadge = true,
  isBookmarked,
  onToggleBookmark,
  highlightQuery,
  isSpotlight = false,
}: {
  entry: HandbookEntry;
  isOpen: boolean;
  hasBeenOpened?: boolean;
  onToggle: () => void;
  onCollapseFromBottom?: () => void;
  variant?: "grouped" | "standalone";
  showCategoryBadge?: boolean;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  highlightQuery?: string;
  isSpotlight?: boolean;
}) {
  const category = HANDBOOK_CATEGORIES[entry.category];
  const categoryUi = HANDBOOK_CATEGORY_UI[entry.category];
  const CategoryIcon = categoryUi.icon;
  const isGrouped = variant === "grouped";
  const shouldRenderBody = isOpen || hasBeenOpened;

  const bodyMatchCount = useMemo(
    () => (highlightQuery ? countEntryBodyMatches(entry, highlightQuery) : 0),
    [entry, highlightQuery]
  );

  const matchSnippet = useMemo(
    () => (highlightQuery && !isOpen ? getEntryMatchSnippet(entry, highlightQuery) : null),
    [entry, highlightQuery, isOpen]
  );

  const handleJumpToFirstMatch = () => {
    const scrollToMatch = () => {
      const panel = document.getElementById(`handbook-panel-${entry.id}`);
      const firstMatch = panel?.querySelector('[data-handbook-match="true"]');
      if (firstMatch instanceof HTMLElement) {
        firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    if (isOpen) {
      scrollToMatch();
      return;
    }

    onToggle();
    window.setTimeout(scrollToMatch, 180);
  };

  return (
    <div
      id={`handbook-item-${entry.id}`}
      className={cn(
        "scroll-mt-24 transition-colors duration-200",
        isGrouped
          ? cn(
              isSpotlight
                ? "bg-blue-50/70 dark:bg-blue-500/15 ring-1 ring-inset ring-blue-400/70"
                : isOpen
                  ? "bg-blue-50/50 dark:bg-blue-500/10"
                  : "bg-transparent"
            )
          : cn(
              "overflow-hidden rounded-2xl border bg-white dark:bg-card",
              isSpotlight
                ? "border-blue-400 ring-2 ring-blue-400/80 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                : isOpen
                  ? categoryUi.openBorderClass
                  : "border-slate-200/75 dark:border-slate-800 shadow-sm dark:shadow-none hover:border-blue-200/70 dark:hover:border-blue-500/40 hover:shadow-md dark:hover:shadow-none"
            )
      )}
    >
      <div
        className={cn(
          "flex items-start gap-2 px-3.5 py-2.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/50 sm:px-4 sm:py-3",
          isGrouped && isOpen && "hover:bg-blue-50/35 dark:hover:bg-blue-500/15"
        )}
      >
        {!isGrouped && (
          <div
            className={cn(
              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1",
              categoryUi.iconClass
            )}
          >
            <CategoryIcon className="h-4 w-4" strokeWidth={2.2} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          {((!isGrouped && showCategoryBadge) || bodyMatchCount > 0) && (
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              {!isGrouped && showCategoryBadge && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold",
                    category.color
                  )}
                >
                  {category.label}
                </span>
              )}

              {bodyMatchCount > 0 && (
                <button
                  type="button"
                  onClick={handleJumpToFirstMatch}
                  title={
                    isOpen
                      ? "Cuộn tới từ khóa khớp đầu tiên trong nội dung"
                      : "Mở và cuộn tới từ khóa khớp trong nội dung"
                  }
                  aria-label={`${bodyMatchCount} kết quả khớp trong nội dung ${entry.title}`}
                  className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-amber-200/80 dark:border-amber-500/35 bg-amber-100/90 dark:bg-amber-500/20 px-1.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-200/80 dark:hover:bg-amber-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="h-3 w-3 shrink-0" />
                  <span>{bodyMatchCount} khớp</span>
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`handbook-panel-${entry.id}`}
            onClick={onToggle}
            className="block w-full min-w-0 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
          >
            <h4 className="text-[13.5px] font-bold leading-snug text-slate-900 dark:text-slate-100 sm:text-[14px]">
              <HighlightedText text={entry.title} query={highlightQuery} markDataAttr={false} />
              {entry.badge && (
                <span className="ml-1.5 inline-flex align-middle rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-slate-600 dark:text-slate-300">
                  {entry.badge}
                </span>
              )}
            </h4>

            <p className="mt-0.5 line-clamp-1 text-[11px] font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              <HighlightedText text={entry.summary} query={highlightQuery} markDataAttr={false} />
            </p>

            {matchSnippet && (
              <div className="mt-1.5 border-l-2 border-amber-300/80 pl-2 text-[11px] leading-relaxed text-slate-600 dark:border-amber-500/40 dark:text-slate-300 line-clamp-2">
                <HighlightedText text={matchSnippet} query={highlightQuery} markDataAttr={false} />
              </div>
            )}
          </button>
        </div>

        <div className="mt-0.5 flex w-[60px] shrink-0 items-center justify-end gap-1">
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? `Bỏ lưu ${entry.title}` : `Lưu ${entry.title}`}
            title={isBookmarked ? "Bỏ lưu mục này" : "Lưu để xem nhanh"}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer",
              isBookmarked
                ? "border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100/80 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                : "border-transparent text-slate-300 dark:text-slate-500 hover:border-slate-200/80 dark:hover:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:text-slate-500 dark:hover:text-slate-300"
            )}
          >
            <Bookmark className={cn("h-3.5 w-3.5", isBookmarked && "fill-amber-400")} />
          </button>

          <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? `Thu gọn ${entry.title}` : `Mở rộng ${entry.title}`}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg border transition-all duration-200 cursor-pointer",
              isOpen
                ? "rotate-180 border-blue-200/80 bg-blue-50 text-blue-600 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-400"
                : "border-transparent bg-transparent text-slate-400 dark:text-slate-500 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        id={`handbook-panel-${entry.id}`}
        aria-hidden={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-150 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          {shouldRenderBody && (
            <div
              className={cn(
                "space-y-3 border-t border-slate-100 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/40 px-3.5 py-3 sm:px-4 sm:py-3.5"
              )}
            >
              <HandbookBlockRenderer blocks={entry.blocks} highlightQuery={highlightQuery} />

              <div className="flex items-center justify-between gap-2 border-t border-slate-100/80 dark:border-slate-800 pt-2">
                <button
                  type="button"
                  onClick={onCollapseFromBottom ?? onToggle}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Thu gọn</span>
                </button>

                {entry.sourceAnchor && (
                  <button
                    type="button"
                    onClick={() => openExternalUrl(`${HANDBOOK_SOURCE_URL}#${entry.sourceAnchor}`)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500 transition-colors hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    <span>Xem mục gốc trên website HUFLIT</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
