import { describe, expect, it } from "vitest";

import {
  countEntryBodyMatches,
  countHandbookByCategory,
  filterHandbookEntries,
  findHighlightRanges,
  getEntryMatchSnippet,
  HANDBOOK_CATEGORIES,
  HANDBOOK_ENTRIES,
  hasTextMatch,
  normalizeVietnameseText,
} from "../../../constants/handbook";

describe("HUFLIT Student Handbook 2026 data & search", () => {
  it("contains all 7 categories and 30 unique handbook entries", () => {
    expect(Object.keys(HANDBOOK_CATEGORIES)).toHaveLength(7);
    expect(HANDBOOK_ENTRIES).toHaveLength(30);

    const ids = new Set(HANDBOOK_ENTRIES.map((entry) => entry.id));
    expect(ids.size).toBe(HANDBOOK_ENTRIES.length);

    for (const entry of HANDBOOK_ENTRIES) {
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.summary.trim().length).toBeGreaterThan(0);
      expect(entry.blocks.length).toBeGreaterThan(0);
      expect(HANDBOOK_CATEGORIES[entry.category]).toBeDefined();
    }
  });

  it("includes full 21 Q&A items in quy-che-dao-tao and 13 units in lien-he-cac-don-vi", () => {
    const quyChe = HANDBOOK_ENTRIES.find((entry) => entry.id === "quy-che-dao-tao");
    expect(quyChe).toBeDefined();
    const qaBlock = quyChe?.blocks.find((block) => block.type === "qa");
    expect(qaBlock?.type).toBe("qa");
    if (qaBlock?.type === "qa") {
      expect(qaBlock.items).toHaveLength(21);
    }

    const contacts = HANDBOOK_ENTRIES.find((entry) => entry.id === "lien-he-cac-don-vi");
    expect(contacts).toBeDefined();
    const tableBlock = contacts?.blocks.find((block) => block.type === "table");
    expect(tableBlock?.type).toBe("table");
    if (tableBlock?.type === "table") {
      expect(tableBlock.rows).toHaveLength(13);
    }
  });

  it("normalizes Vietnamese accents and Đ/đ properly", () => {
    expect(normalizeVietnameseText("  Đóng Học Phí & Điểm Rèn Luyện  ")).toBe(
      "dong hoc phi & diem ren luyen"
    );
  });

  it("filters accurately by accent-insensitive search query and category", () => {
    const phucKhao = filterHandbookEntries(HANDBOOK_ENTRIES, "all", "phuc khao");
    expect(phucKhao.some((entry) => entry.id === "quy-dinh-kiem-tra-danh-gia")).toBe(true);

    const baiXe = filterHandbookEntries(HANDBOOK_ENTRIES, "life", "bai xe");
    expect(baiXe.map((entry) => entry.id)).toEqual(["bai-xe-gan-huflit"]);

    const quyHoTro = filterHandbookEntries(HANDBOOK_ENTRIES, "scholarship", "0%");
    expect(quyHoTro.some((entry) => entry.id === "quy-ho-tro-sinh-vien")).toBe(true);

    const empty = filterHandbookEntries(HANDBOOK_ENTRIES, "campus", "phuc khao");
    expect(empty).toHaveLength(0);
  });

  it("counts entries per category accurately", () => {
    const counts = countHandbookByCategory(HANDBOOK_ENTRIES);
    expect(counts.all).toBe(HANDBOOK_ENTRIES.length);

    const sum = Object.keys(HANDBOOK_CATEGORIES).reduce(
      (acc, key) => acc + (counts[key] ?? 0),
      0
    );
    expect(sum).toBe(HANDBOOK_ENTRIES.length);
  });

  it("highlights accent-insensitive matches accurately while preserving original text", () => {
    const segments = findHighlightRanges("Đóng Học Phí & Điểm Rèn Luyện", "dong hoc phi");
    expect(segments).toEqual([
      { text: "Đóng Học Phí", match: true },
      { text: " & Điểm Rèn Luyện", match: false },
    ]);

    const plain = findHighlightRanges("Quy chế đào tạo", "   ");
    expect(plain).toEqual([{ text: "Quy chế đào tạo", match: false }]);
  });

  it("includes the tuition extension form link in dong-hoc-phi", () => {
    const dongHocPhi = HANDBOOK_ENTRIES.find((entry) => entry.id === "dong-hoc-phi");
    expect(dongHocPhi).toBeDefined();
    const linksBlock = dongHocPhi?.blocks.find((block) => block.type === "links");
    expect(linksBlock?.type).toBe("links");
    if (linksBlock?.type === "links") {
      expect(
        linksBlock.items.some(
          (item) =>
            item.url ===
            "https://portal.huflit.edu.vn/News/Detail/3318/Mau-don-Gia-han-dong-hoc-phi-sinh-vien"
        )
      ).toBe(true);
    }
  });

  it("includes the scholarship form link in hoc-bong-tu-hao", () => {
    const hocBongTuHao = HANDBOOK_ENTRIES.find((entry) => entry.id === "hoc-bong-tu-hao");
    expect(hocBongTuHao).toBeDefined();
    const linksBlock = hocBongTuHao?.blocks.find((block) => block.type === "links");
    expect(linksBlock?.type).toBe("links");
    if (linksBlock?.type === "links") {
      expect(
        linksBlock.items.some(
          (item) =>
            item.url ===
            "https://portal.huflit.edu.vn/News/Detail/3539/Mau-don-lien-quan-Hoc-bong"
        )
      ).toBe(true);
    }
  });

  it("detects, counts, and extracts body match snippets across blocks", () => {
    expect(hasTextMatch("Đơn phúc khảo bài thi", "phuc khao")).toBe(true);
    expect(hasTextMatch("Đơn phúc khảo bài thi", "")).toBe(false);
    expect(hasTextMatch(undefined, "phuc khao")).toBe(false);

    const quyChe = HANDBOOK_ENTRIES.find((entry) => entry.id === "quy-che-dao-tao");
    expect(quyChe).toBeDefined();
    if (quyChe) {
      expect(countEntryBodyMatches(quyChe, "")).toBe(0);
      expect(getEntryMatchSnippet(quyChe, "")).toBeNull();

      const count = countEntryBodyMatches(quyChe, "hoc lai");
      expect(count).toBeGreaterThan(0);

      const snippet = getEntryMatchSnippet(quyChe, "hoc lai");
      expect(snippet).toBeTruthy();
      expect(normalizeVietnameseText(snippet ?? "")).toContain("hoc lai");
    }

    const contacts = HANDBOOK_ENTRIES.find((entry) => entry.id === "lien-he-cac-don-vi");
    expect(contacts).toBeDefined();
    if (contacts) {
      const tableSnippet = getEntryMatchSnippet(contacts, "cong tac sinh vien");
      expect(tableSnippet).toBeTruthy();
      expect(normalizeVietnameseText(tableSnippet ?? "")).toContain("cong tac sinh vien");
      expect(getEntryMatchSnippet(contacts, "tu khoa khong ton tai xyz")).toBeNull();
    }
  });
});
