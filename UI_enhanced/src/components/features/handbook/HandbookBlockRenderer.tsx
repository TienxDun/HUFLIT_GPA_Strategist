"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Info, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";

import { type HandbookBlock } from "@/constants/handbook";
import { cn } from "@/lib/utils";

import { openExternalUrl } from "../news/news-utils";

const NOTE_TONE_STYLES = {
  info: "border-blue-200/80 bg-blue-50/70 text-blue-900",
  warning: "border-amber-200/80 bg-amber-50/80 text-amber-900",
  highlight: "border-emerald-200/80 bg-emerald-50/70 text-emerald-900",
} as const;

const BADGE_TONE_STYLES = {
  blue: "border-blue-200/80 bg-blue-50 text-blue-700",
  emerald: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200/80 bg-amber-50 text-amber-700",
  rose: "border-rose-200/80 bg-rose-50 text-rose-700",
  slate: "border-slate-200/80 bg-slate-50 text-slate-700",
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
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-white text-slate-400 transition-colors hover:border-blue-200 hover:text-blue-600 cursor-pointer"
    >
      {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}

export function HandbookBlockRenderer({ blocks }: { blocks: HandbookBlock[] }) {
  return (
    <div className="space-y-3 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
      {blocks.map((block, index) => (
        <HandbookSingleBlock key={index} block={block} />
      ))}
    </div>
  );
}

function HandbookSingleBlock({ block }: { block: HandbookBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p className="leading-relaxed text-slate-600">{block.text}</p>;

    case "subheading":
      return (
        <h5 className="pt-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-800 sm:text-xs">
          {block.text}
        </h5>
      );

    case "note": {
      const tone = block.tone ?? "info";
      return (
        <div
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed",
            NOTE_TONE_STYLES[tone]
          )}
        >
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-80" />
          <span>{block.text}</span>
        </div>
      );
    }

    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          className={cn(
            "space-y-1.5 pl-4 text-slate-600",
            block.ordered ? "list-decimal" : "list-disc marker:text-blue-500"
          )}
        >
          {block.items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ListTag>
      );
    }

    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <table className="w-full min-w-[440px] border-collapse text-left text-[11px] sm:text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/95 text-[10px] uppercase tracking-wider text-slate-500 sm:text-[11px]">
                {block.headers.map((header, idx) => (
                  <th key={idx} className="whitespace-nowrap px-3 py-2.5 font-bold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {block.rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="even:bg-slate-50/40 hover:bg-blue-50/35 transition-colors"
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className={cn(
                        "px-3 py-2 align-top leading-relaxed text-slate-600",
                        cellIdx === 0 && "font-semibold text-slate-800"
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "qa":
      return (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {block.items.map((item, idx) => {
            const { num, text } = splitQaPrefix(item.q);
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition-colors hover:border-slate-200/80 hover:bg-slate-50"
              >
                <div className="flex items-start gap-2">
                  {num && (
                    <span className="mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-100/80 px-1.5 text-[10px] font-extrabold text-blue-700">
                      {num}
                    </span>
                  )}
                  <p className="font-bold leading-snug text-slate-800">{text}</p>
                </div>
                <p className={cn("mt-1.5 leading-relaxed text-slate-600", num && "pl-7")}>
                  {item.a}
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
            return (
              <div
                key={idx}
                className={cn(
                  "inline-flex flex-wrap items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px]",
                  BADGE_TONE_STYLES[tone]
                )}
              >
                <span className="font-bold">{item.label}</span>
                {item.value && <span className="opacity-85">· {item.value}</span>}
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
          {block.items.map((contact, idx) => (
            <div
              key={idx}
              className="space-y-1.5 rounded-xl border border-slate-200/75 bg-slate-50/60 p-3"
            >
              <p className="font-bold text-slate-800">{contact.label}</p>
              {contact.phone && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span className="break-words">{contact.phone}</span>
                  </span>
                  <CopyButton value={contact.phone} label="số điện thoại" />
                </div>
              )}
              {contact.email && (
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-w-0 items-center gap-1.5 text-blue-600 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{contact.email}</span>
                  </a>
                  <CopyButton value={contact.email} label="email" />
                </div>
              )}
              {contact.address && (
                <div className="flex items-start gap-1.5 text-xs text-slate-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{contact.address}</span>
                </div>
              )}
              {contact.note && (
                <p className="text-[11px] leading-relaxed text-slate-500">{contact.note}</p>
              )}
            </div>
          ))}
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200/80 bg-blue-50/60 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-all hover:bg-blue-100/70 active:scale-[0.98] cursor-pointer"
            >
              <span>{link.label}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </button>
          ))}
        </div>
      );
  }
}
