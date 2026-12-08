"use client";

import { Bookmark, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

import {
  findHighlightRanges,
  HANDBOOK_CATEGORIES,
  HANDBOOK_SOURCE_URL,
  type HandbookEntry,
} from "@/constants/handbook";
import { cn } from "@/lib/utils";

import { openExternalUrl } from "../news/news-utils";
import { HandbookBlockRenderer } from "./HandbookBlockRenderer";
import { HANDBOOK_CATEGORY_UI } from "./handbook-ui-config";

function HighlightedText({ text, query }: { text: string; query?: string }) {
  if (!query || !query.trim()) {
    return <>{text}</>;
  }

  const segments = findHighlightRanges(text, query);
  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark
            key={index}
            className="rounded bg-amber-100/90 px-0.5 font-semibold text-amber-950"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </>
  );
}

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

  return (
    <div
      id={`handbook-item-${entry.id}`}
      className={cn(
        "scroll-mt-24 transition-colors duration-200",
        isGrouped
          ? cn(
              isSpotlight
                ? "bg-blue-50/70 ring-1 ring-inset ring-blue-400/70"
                : isOpen
                  ? "bg-blue-50/25"
                  : "bg-transparent"
            )
          : cn(
              "overflow-hidden rounded-2xl border bg-white",
              isSpotlight
                ? "border-blue-400 ring-2 ring-blue-400/80 shadow-[0_0_0_4px_rgba(59,130,246,0.12)]"
                : isOpen
                  ? categoryUi.openBorderClass
                  : "border-slate-200/75 shadow-sm hover:border-blue-200/70 hover:shadow-md"
            )
      )}
    >
      <div
        className={cn(
          "flex items-start gap-2 px-3.5 py-2.5 transition-colors hover:bg-slate-50/70 sm:px-4 sm:py-3",
          isGrouped && isOpen && "hover:bg-blue-50/35"
        )}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`handbook-panel-${entry.id}`}
          onClick={onToggle}
          className="flex min-w-0 flex-1 items-start gap-2.5 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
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

          <div className="min-w-0 flex-1 space-y-0.5">
            {!isGrouped && showCategoryBadge && (
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold",
                    category.color
                  )}
                >
                  {category.label}
                </span>
              </div>
            )}

            <h4 className="text-[13.5px] font-bold leading-snug text-slate-900 sm:text-[14px]">
              <HighlightedText text={entry.title} query={highlightQuery} />
              {entry.badge && (
                <span className="ml-1.5 inline-flex align-middle rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-slate-600">
                  {entry.badge}
                </span>
              )}
            </h4>

            <p className="line-clamp-1 text-[11px] font-medium leading-relaxed text-slate-500">
              <HighlightedText text={entry.summary} query={highlightQuery} />
            </p>
          </div>
        </button>

        <div className="mt-0.5 flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? `Bỏ lưu ${entry.title}` : `Lưu ${entry.title}`}
            title={isBookmarked ? "Bỏ lưu mục này" : "Lưu để xem nhanh"}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer",
              isBookmarked
                ? "border-amber-200 bg-amber-50 text-amber-500 hover:bg-amber-100/80"
                : "border-transparent text-slate-300 hover:border-slate-200/80 hover:bg-slate-100/80 hover:text-slate-500"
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
                ? "rotate-180 border-blue-200/80 bg-blue-50 text-blue-600"
                : "border-transparent bg-transparent text-slate-400 hover:bg-slate-100/80 hover:text-slate-600"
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
                "space-y-3 border-t border-slate-100 px-3.5 py-3 sm:px-4 sm:py-3.5",
                isGrouped && "bg-white/95"
              )}
            >
              <HandbookBlockRenderer blocks={entry.blocks} />

              <div className="flex items-center justify-between gap-2 border-t border-slate-100/80 pt-2">
                <button
                  type="button"
                  onClick={onCollapseFromBottom ?? onToggle}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Thu gọn</span>
                </button>

                {entry.sourceAnchor && (
                  <button
                    type="button"
                    onClick={() => openExternalUrl(`${HANDBOOK_SOURCE_URL}#${entry.sourceAnchor}`)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 transition-colors hover:text-blue-600 cursor-pointer"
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
