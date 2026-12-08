import { ACADEMIC_ENTRIES } from "./data-academic";
import { CAMPUS_ENTRIES } from "./data-campus";
import { CAREER_AND_ABOUT_ENTRIES } from "./data-career-about";
import { SCHOLARSHIP_ENTRIES } from "./data-scholarship";
import { SERVICES_AND_LIFE_ENTRIES } from "./data-services-life";
import { HANDBOOK_CATEGORIES, HANDBOOK_SOURCE_URL } from "./categories";
import { type HandbookBlock, type HandbookCategoryKey, type HandbookEntry } from "./types";

export * from "./types";
export { HANDBOOK_CATEGORIES, HANDBOOK_SOURCE_URL };

export const HANDBOOK_ENTRIES: HandbookEntry[] = [
  ...ACADEMIC_ENTRIES,
  ...SCHOLARSHIP_ENTRIES,
  ...CAMPUS_ENTRIES,
  ...SERVICES_AND_LIFE_ENTRIES,
  ...CAREER_AND_ABOUT_ENTRIES,
];

export function normalizeVietnameseText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

export function findHighlightRanges(text: string, query: string): HighlightSegment[] {
  const normalizedQuery = normalizeVietnameseText(query);
  if (!normalizedQuery || !text) {
    return [{ text, match: false }];
  }

  let normalizedText = "";
  const charStarts: number[] = [];
  const charEnds: number[] = [];

  let offset = 0;
  for (const ch of text) {
    const start = offset;
    const end = offset + ch.length;
    offset = end;

    const norm = ch
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();

    for (let i = 0; i < norm.length; i++) {
      normalizedText += norm[i];
      charStarts.push(start);
      charEnds.push(end);
    }
  }

  const matchedRanges: [number, number][] = [];
  let searchFrom = 0;

  while (searchFrom <= normalizedText.length - normalizedQuery.length) {
    const idx = normalizedText.indexOf(normalizedQuery, searchFrom);
    if (idx === -1) break;
    const origStart = charStarts[idx];
    const origEnd = charEnds[idx + normalizedQuery.length - 1];
    matchedRanges.push([origStart, origEnd]);
    searchFrom = idx + normalizedQuery.length;
  }

  if (matchedRanges.length === 0) {
    return [{ text, match: false }];
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const [start, end] of matchedRanges) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false });
    }
    if (end > start) {
      segments.push({ text: text.slice(start, end), match: true });
    }
    cursor = Math.max(cursor, end);
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }

  return segments;
}

function collectBlockText(block: HandbookBlock): string[] {
  switch (block.type) {
    case "paragraph":
    case "note":
    case "subheading":
      return [block.text];
    case "list":
      return block.items;
    case "table":
      return [...block.headers, ...block.rows.flat()];
    case "qa":
      return block.items.flatMap((item) => [item.q, item.a]);
    case "links":
      return block.items.flatMap((item) => [item.label, item.url, item.description ?? ""]);
    case "contacts":
      return block.items.flatMap((item) => [
        item.label,
        item.phone ?? "",
        item.email ?? "",
        item.address ?? "",
        item.note ?? "",
      ]);
    case "badges":
      return block.items.flatMap((item) => [item.label, item.value ?? ""]);
  }
}

export function getEntrySearchableText(entry: HandbookEntry): string {
  const parts = [
    entry.title,
    entry.summary,
    entry.badge ?? "",
    ...entry.keywords,
    ...entry.blocks.flatMap(collectBlockText),
  ];
  return normalizeVietnameseText(parts.join(" "));
}

export function filterHandbookEntries(
  entries: HandbookEntry[],
  category: string,
  query: string
): HandbookEntry[] {
  const normalizedQuery = normalizeVietnameseText(query);

  return entries.filter((entry) => {
    const matchesCategory = category === "all" || entry.category === (category as HandbookCategoryKey);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return getEntrySearchableText(entry).includes(normalizedQuery);
  });
}

export function countHandbookByCategory(entries: HandbookEntry[]): Record<string, number> {
  const counts: Record<string, number> = { all: entries.length };
  for (const key of Object.keys(HANDBOOK_CATEGORIES)) {
    counts[key] = 0;
  }
  for (const entry of entries) {
    counts[entry.category] = (counts[entry.category] || 0) + 1;
  }
  return counts;
}
