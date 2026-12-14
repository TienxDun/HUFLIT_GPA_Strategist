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

export function hasTextMatch(text: string | undefined, query?: string): boolean {
  if (!text || !query || !query.trim()) return false;
  return findHighlightRanges(text, query).some((segment) => segment.match);
}

export function countEntryBodyMatches(entry: HandbookEntry, query: string): number {
  if (!query.trim()) return 0;
  let total = 0;
  for (const chunk of entry.blocks.flatMap(collectBlockText)) {
    if (!chunk) continue;
    for (const segment of findHighlightRanges(chunk, query)) {
      if (segment.match) total += 1;
    }
  }
  return total;
}

export function getEntryMatchSnippet(
  entry: HandbookEntry,
  query: string,
  radius = 52
): string | null {
  if (!query.trim()) return null;

  for (const chunk of entry.blocks.flatMap(collectBlockText)) {
    if (!chunk) continue;
    const segments = findHighlightRanges(chunk, query);
    const firstMatchIdx = segments.findIndex((segment) => segment.match);
    if (firstMatchIdx === -1) continue;

    let matchStart = 0;
    for (let i = 0; i < firstMatchIdx; i++) {
      matchStart += segments[i].text.length;
    }
    const matchEnd = matchStart + segments[firstMatchIdx].text.length;

    let sliceStart = Math.max(0, matchStart - radius);
    let sliceEnd = Math.min(chunk.length, matchEnd + radius);

    if (sliceStart > 0) {
      const nextSpace = chunk.indexOf(" ", sliceStart);
      if (nextSpace !== -1 && nextSpace < matchStart) {
        sliceStart = nextSpace + 1;
      }
    }

    if (sliceEnd < chunk.length) {
      const prevSpace = chunk.lastIndexOf(" ", sliceEnd);
      if (prevSpace > matchEnd) {
        sliceEnd = prevSpace;
      }
    }

    const excerpt = chunk.slice(sliceStart, sliceEnd).trim();
    const prefix = sliceStart > 0 ? "…" : "";
    const suffix = sliceEnd < chunk.length ? "…" : "";
    return `${prefix}${excerpt}${suffix}`;
  }

  return null;
}

const SEARCHABLE_TEXT_CACHE = new WeakMap<HandbookEntry, string>();

export function getEntrySearchableText(entry: HandbookEntry): string {
  const cached = SEARCHABLE_TEXT_CACHE.get(entry);
  if (cached !== undefined) {
    return cached;
  }

  const parts = [
    entry.title,
    entry.summary,
    entry.badge ?? "",
    ...entry.keywords,
    ...entry.blocks.flatMap(collectBlockText),
  ];
  const normalized = normalizeVietnameseText(parts.join(" "));
  SEARCHABLE_TEXT_CACHE.set(entry, normalized);
  return normalized;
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
