import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchFeedbacks,
  normalizeFeedbackItem,
  replyToFeedback,
  verifyAdminKey,
} from "../../../lib/api/feedback";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("normalizeFeedbackItem", () => {
  it("normalizes snake_case fields from Google Apps Script", () => {
    const item = normalizeFeedbackItem({
      id: "fb_123",
      row_index: 5,
      name: "Minh Anh",
      type: "improvement",
      content: "Thêm tùy chọn -- cho môn học",
      timestamp: "16:26:45 12/12/2026",
      reply: "Anh đã cập nhật rồi nhé!",
      reply_at: "19:00 13/12/2026",
    });

    expect(item).toEqual({
      id: "fb_123",
      rowIndex: 5,
      name: "Minh Anh",
      type: "improvement",
      content: "Thêm tùy chọn -- cho môn học",
      timestamp: "16:26:45 12/12/2026",
      reply: "Anh đã cập nhật rồi nhé!",
      replyAt: "19:00 13/12/2026",
    });
  });

  it("normalizes camelCase fields and handles legacy rows without id or reply", () => {
    const item = normalizeFeedbackItem({
      rowIndex: 2,
      name: "",
      type: "unknown_type",
      content: "Nội dung góp ý cũ",
      timestamp: "10:00 01/06/2026",
      reply: "   ",
      replyAt: "",
    });

    expect(item).toEqual({
      rowIndex: 2,
      name: "Ẩn danh",
      type: "other",
      content: "Nội dung góp ý cũ",
      timestamp: "10:00 01/06/2026",
    });
  });
});

describe("fetchFeedbacks", () => {
  it("queries sheet=feedback and reverses rows so newest renders first", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { id: "fb_1", name: "Old", type: "other", content: "Old feedback", timestamp: "01/01/2026" },
        { id: "fb_2", name: "New", type: "improvement", content: "New feedback", timestamp: "13/12/2026" },
      ],
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const list = await fetchFeedbacks();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain("?sheet=feedback&t=");
    expect(list.map((i) => i.id)).toEqual(["fb_2", "fb_1"]);
  });
});

describe("verifyAdminKey", () => {
  it("rejects empty key before making a network request", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await verifyAdminKey("   ");
    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns success when Apps Script verifies key", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    }) as unknown as typeof fetch;

    const result = await verifyAdminKey("secret-admin");
    expect(result).toEqual({ success: true });
  });

  it("returns server error message when key is invalid", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Mã Admin không chính xác." }),
    }) as unknown as typeof fetch;

    const result = await verifyAdminKey("wrong-key");
    expect(result).toEqual({
      success: false,
      error: "Mã Admin không chính xác.",
    });
  });

  it("handles network failure gracefully", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network error")) as unknown as typeof fetch;

    const result = await verifyAdminKey("secret-admin");
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});

describe("replyToFeedback", () => {
  it("sends reply payload with sheet='feedback' and returns normalized reply data", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        reply: "Cảm ơn bạn, đã hỗ trợ tính năng này!",
        reply_at: "19:05 13/12/2026",
      }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await replyToFeedback({
      id: "fb_123",
      reply: "  Cảm ơn bạn, đã hỗ trợ tính năng này!  ",
      adminKey: "secret-admin",
    });

    expect(result).toEqual({
      success: true,
      reply: "Cảm ơn bạn, đã hỗ trợ tính năng này!",
      replyAt: "19:05 13/12/2026",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      sheet: "feedback",
      action: "reply",
      id: "fb_123",
      reply: "Cảm ơn bạn, đã hỗ trợ tính năng này!",
      adminKey: "secret-admin",
    });
  });

  it("returns error when id is missing on feedback item", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await replyToFeedback({
      reply: "Test",
      adminKey: "secret-admin",
    });

    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns error when Apps Script rejects unauthorized reply", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Mã Admin không chính xác." }),
    }) as unknown as typeof fetch;

    const result = await replyToFeedback({
      id: "fb_123",
      reply: "Test",
      adminKey: "bad-key",
    });

    expect(result).toEqual({
      success: false,
      error: "Mã Admin không chính xác.",
    });
  });
});
