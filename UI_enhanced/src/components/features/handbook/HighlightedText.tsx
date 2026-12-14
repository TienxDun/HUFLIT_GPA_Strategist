"use client";

import { findHighlightRanges } from "@/constants/handbook";

interface HighlightedTextProps {
  text: string;
  query?: string;
  markDataAttr?: boolean;
}

export function HighlightedText({
  text,
  query,
  markDataAttr = true,
}: HighlightedTextProps) {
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
            {...(markDataAttr ? { "data-handbook-match": "true" } : {})}
            className="rounded bg-amber-200/80 dark:bg-amber-400/30 px-0.5 font-semibold text-amber-950 dark:text-amber-100 ring-1 ring-amber-300/60 dark:ring-amber-400/30"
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
