export type HandbookCategoryKey =
  | "academic"
  | "scholarship"
  | "campus"
  | "services"
  | "life"
  | "career"
  | "about";

export type HandbookBlock =
  | { type: "paragraph"; text: string }
  | { type: "note"; tone?: "info" | "warning" | "highlight"; text: string }
  | { type: "subheading"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "qa"; items: { q: string; a: string }[] }
  | {
      type: "links";
      items: { label: string; url: string; description?: string }[];
    }
  | {
      type: "contacts";
      items: {
        label: string;
        phone?: string;
        email?: string;
        address?: string;
        note?: string;
      }[];
    }
  | {
      type: "badges";
      items: {
        label: string;
        value?: string;
        tone?: "blue" | "emerald" | "amber" | "rose" | "slate";
      }[];
    };

export interface HandbookEntry {
  id: string;
  category: HandbookCategoryKey;
  title: string;
  summary: string;
  badge?: string;
  keywords: string[];
  sourceAnchor?: string;
  blocks: HandbookBlock[];
}
