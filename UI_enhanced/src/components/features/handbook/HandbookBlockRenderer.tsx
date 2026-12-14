"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Info, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";

import { hasTextMatch, type HandbookBlock } from "@/constants/handbook";
import { cn } from "@/lib/utils";

import { openExternalUrl } from "../news/news-utils";
import { HighlightedText } from "./HighlightedText";

const NOTE_TONE_STYLES = {
  info: "border-blue-200/80 bg-blue-50/70 text-blue-900 dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-blue-200",
  warning: "border-amber-200/80 bg-amber-50/80 text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200",
  highlight: "border-emerald-200/80 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200",
} as const;

const BADGE_TONE_STYLES = {
  blue: "border-blue-200/80 bg-blue-50 text-blue-700 dark:border-blue-500/25 dark:bg-blue-500/15 dark:text-blue-300",
  emerald: "border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300",
  amber: "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300",
  rose: "border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300",
  slate: "border-slate-200/80 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300",
} as const;

function splitQaPrefix(question: string): { num: string | null; text: string } {
  const match = question.match(/^(\d+)\.\s*(.+)$/);
  if (!match) return { num: null, text: question };
  return { num: match[1].padStart(2, "0"), text: match[2] };
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`Đã sao chép ${label}`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Không thể sao chép vào bộ nhớ tạm.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Sao chép ${label}`}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-400 transition-colors hover:border-blue-200 dark:hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

export function HandbookBlockRenderer({
  blocks,
  highlightQuery,
}: {
  blocks: HandbookBlock[];
  highlightQuery?: string;
}) {
  return (
    <div className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
      {blocks.map((block, index) => (
        <HandbookSingleBlock key={index} block={block} highlightQuery={highlightQuery} />
      ))}
    </div>
  );
}

function HandbookSingleBlock({
  block,
  highlightQuery,
}: {
  block: HandbookBlock;
  highlightQuery?: string;
}) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
          <HighlightedText text={block.text} query={highlightQuery} />
        </p>
      );

    case "subheading":
      return (
        <h5 className="pt-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 sm:text-xs">
          <HighlightedText text={block.text} query={highlightQuery} />
        </h5>
      );

    case "note": {
      const tone = block.tone ?? "info";
      return (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed",
            NOTE_TONE_STYLES[tone],
            hasTextMatch(block.text, highlightQuery) && "ring-1 ring-amber-400/70"
          )}
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-80" />
          <span>
            <HighlightedText text={block.text} query={highlightQuery} />
          </span>
        </div>
      );
    }

    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          className={cn(
            "space-y-1.5 pl-4 text-slate-600 dark:text-slate-300",
            block.ordered ? "list-decimal" : "list-disc marker:text-blue-500 dark:marker:text-blue-400"
          )}
        >
          {block.items.map((item, idx) => (
            <li
              key={idx}
              className={cn(
                "leading-relaxed",
                hasTextMatch(item, highlightQuery) &&
                  "rounded-md bg-amber-50/70 dark:bg-amber-500/10 px-1.5 py-0.5 -mx-1.5"
              )}
            >
              <HighlightedText text={item} query={highlightQuery} />
            </li>
          ))}
        </ListTag>
      );
    }

    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none">
          <table className="w-full min-w-[440px] border-collapse text-left text-[11px] sm:text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-800/60 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
                {block.headers.map((header, idx) => (
                  <th key={idx} className="whitespace-nowrap px-3 py-2.5 font-bold">
                    <HighlightedText text={header} query={highlightQuery} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {block.rows.map((row, rowIdx) => {
                const rowMatches = row.some((cell) => hasTextMatch(cell, highlightQuery));
                return (
                  <tr
                    key={rowIdx}
                    className={cn(
                      "transition-colors",
                      rowMatches
                        ? "bg-amber-50/75 dark:bg-amber-500/12 hover:bg-amber-100/60 dark:hover:bg-amber-500/20"
                        : "even:bg-slate-50/40 dark:even:bg-slate-800/30 hover:bg-blue-50/35 dark:hover:bg-blue-500/10"
                    )}
                  >
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className={cn(
                          "px-3 py-2 align-top leading-relaxed text-slate-600 dark:text-slate-300",
                          cellIdx === 0 && "font-semibold text-slate-800 dark:text-slate-100"
                        )}
                      >
                        <HighlightedText text={cell} query={highlightQuery} />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );

    case "qa":
      return (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {block.items.map((item, idx) => {
            const { num, text } = splitQaPrefix(item.q);
            const qaMatches =
              hasTextMatch(item.q, highlightQuery) || hasTextMatch(item.a, highlightQuery);
            return (
              <div
                key={idx}
                className={cn(
                  "rounded-xl border px-3 py-2.5 transition-colors",
                  qaMatches
                    ? "border-amber-300/90 bg-amber-50/55 dark:border-amber-500/35 dark:bg-amber-500/10"
                    : "border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-200/80 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                )}
              >
                <div className="flex items-start gap-2">
                  {num && (
                    <span className="mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-100/80 dark:bg-blue-500/20 px-1.5 text-[10px] font-extrabold text-blue-700 dark:text-blue-300">
                      {num}
                    </span>
                  )}
                  <p className="font-bold leading-snug text-slate-800 dark:text-slate-100">
                    <HighlightedText text={text} query={highlightQuery} />
                  </p>
                </div>
                <p className={cn("mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300", num && "pl-7")}>
                  <HighlightedText text={item.a} query={highlightQuery} />
                </p>
              </div>
            );
          })}
        </div>
      );

    case "badges":
      return (
        <div className="flex flex-wrap gap-2">
          {block.items.map((item, idx) => {
            const tone = item.tone ?? "slate";
            const badgeMatches =
              hasTextMatch(item.label, highlightQuery) || hasTextMatch(item.value, highlightQuery);
            return (
              <div
                key={idx}
                className={cn(
                  "inline-flex flex-wrap items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px]",
                  BADGE_TONE_STYLES[tone],
                  badgeMatches && "ring-1 ring-amber-400/70"
                )}
              >
                <span className="font-bold">
                  <HighlightedText text={item.label} query={highlightQuery} />
                </span>
                {item.value && (
                  <span className="opacity-85">
                    · <HighlightedText text={item.value} query={highlightQuery} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      );

    case "contacts":
      return (
        <div
          className={cn(
            "grid grid-cols-1 gap-2",
            block.items.length >= 2 && "sm:grid-cols-2"
          )}
        >
          {block.items.map((contact, idx) => {
            const contactMatches =
              hasTextMatch(contact.label, highlightQuery) ||
              hasTextMatch(contact.phone, highlightQuery) ||
              hasTextMatch(contact.email, highlightQuery) ||
              hasTextMatch(contact.address, highlightQuery) ||
              hasTextMatch(contact.note, highlightQuery);

            return (
              <div
                key={idx}
                className={cn(
                  "space-y-1.5 rounded-xl border p-3 transition-colors",
                  contactMatches
                    ? "border-amber-300/90 bg-amber-50/55 dark:border-amber-500/35 dark:bg-amber-500/10"
                    : "border-slate-200/75 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
                )}
              >
                <p className="font-bold text-slate-800 dark:text-slate-100">
                  <HighlightedText text={contact.label} query={highlightQuery} />
                </p>
                {contact.phone && (
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span className="break-words">
                        <HighlightedText text={contact.phone} query={highlightQuery} />
                      </span>
                    </span>
                    <CopyButton value={contact.phone} label="số điện thoại" />
                  </div>
                )}
                {contact.email && (
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex min-w-0 items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        <HighlightedText text={contact.email} query={highlightQuery} />
                      </span>
                    </a>
                    <CopyButton value={contact.email} label="email" />
                  </div>
                )}
                {contact.address && (
                  <div className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      <HighlightedText text={contact.address} query={highlightQuery} />
                    </span>
                  </div>
                )}
                {contact.note && (
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    <HighlightedText text={contact.note} query={highlightQuery} />
                  </p>
                )}
              </div>
            );
          })}
        </div>
      );

    case "links":
      return (
        <div className="flex flex-wrap gap-2">
          {block.items.map((link, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => openExternalUrl(link.url)}
              title={link.description || link.url}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border border-blue-200/80 dark:border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/15 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 transition-all hover:bg-blue-100/70 dark:hover:bg-blue-500/25 active:scale-[0.98] cursor-pointer",
                hasTextMatch(link.label, highlightQuery) && "ring-1 ring-amber-400/70"
              )}
            >
              <span>
                <HighlightedText text={link.label} query={highlightQuery} />
              </span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </button>
          ))}
        </div>
      );
  }
}
