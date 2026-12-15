import { afterEach, describe, expect, it, vi } from "vitest";
import {
  deleteFeedback,
  fetchFeedbacks,
  normalizeFeedbackItem,
  replyToFeedback,
  submitFeedback,
  uploadFeedbackImage,
  uploadReplyImage,
  verifyAdminKey,
} from "../../../lib/api/feedback";
import { imageBase64Payload } from "../../../lib/image-attach";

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
      reply_images: "",
      adminKey: "secret-admin",
    });
  });

  it("sends reply_images and returns normalized reply image file ids", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        reply: "Ảnh minh họa đây nhé",
        reply_at: "20:00 15/12/2026",
        reply_images: " drv_reply_a , drv_reply_b ",
      }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await replyToFeedback({
      id: "fb_123",
      reply: "Ảnh minh họa đây nhé",
      replyImages: ["drv_reply_a", "drv_reply_b"],
      adminKey: "secret-admin",
    });

    expect(result).toEqual({
      success: true,
      reply: "Ảnh minh họa đây nhé",
      replyAt: "20:00 15/12/2026",
      replyImages: ["drv_reply_a", "drv_reply_b"],
    });
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      sheet: "feedback",
      action: "reply",
      id: "fb_123",
      reply: "Ảnh minh họa đây nhé",
      reply_images: "drv_reply_a,drv_reply_b",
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

describe("deleteFeedback", () => {
  it("blocks the request when the admin key is missing", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await deleteFeedback({ id: "fb_1", adminKey: "   " });
    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks the request when the feedback has no id", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await deleteFeedback({ adminKey: "secret-admin" });
    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the trimmed key with the delete action", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await deleteFeedback({ id: "fb_123", adminKey: "  secret-admin  " });
    expect(result).toEqual({ success: true });
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      sheet: "feedback",
      action: "delete",
      id: "fb_123",
      adminKey: "secret-admin",
    });
  });

  it("propagates the server rejection message", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Mã Admin không chính xác." }),
    }) as unknown as typeof fetch;

    const result = await deleteFeedback({ id: "fb_123", adminKey: "bad-key" });
    expect(result).toEqual({ success: false, error: "Mã Admin không chính xác." });
  });

  it("reports failure when the network drops", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Failed to fetch")) as unknown as typeof fetch;

    const result = await deleteFeedback({ id: "fb_123", adminKey: "secret-admin" });
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});

describe("normalizeFeedbackItem images", () => {
  it("splits the comma-joined Drive file ids and drops duplicates", () => {
    const item = normalizeFeedbackItem({
      id: "fb_1",
      name: "Minh Anh",
      type: "bug_report",
      content: "Ảnh lỗi màn hình",
      timestamp: "10:00 15/12/2026",
      images: " drv_a , drv_b ,drv_a",
    });

    expect(item.images).toEqual(["drv_a", "drv_b"]);
  });

  it("omits images for legacy rows without the column", () => {
    const item = normalizeFeedbackItem({
      id: "fb_2",
      name: "Minh Anh",
      type: "other",
      content: "Góp ý cũ",
      timestamp: "10:00 01/06/2026",
      images: "",
    });

    expect(item.images).toBeUndefined();
  });

  it("parses reply_images separately from user images", () => {
    const item = normalizeFeedbackItem({
      id: "fb_3",
      name: "Minh Anh",
      type: "bug_report",
      content: "Góp ý có ảnh phản hồi",
      timestamp: "10:00 15/12/2026",
      images: "drv_user_a",
      reply: "Đã sửa xong",
      reply_at: "11:00 15/12/2026",
      reply_images: " drv_reply_a , drv_reply_b ,drv_reply_a",
    });

    expect(item.images).toEqual(["drv_user_a"]);
    expect(item.replyImages).toEqual(["drv_reply_a", "drv_reply_b"]);
  });
});

describe("uploadFeedbackImage", () => {
  it("posts the base64 payload and returns the Drive file id", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, fileId: "drv_a" }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await uploadFeedbackImage({
      feedbackId: "fb_1",
      index: 0,
      mimeType: "image/jpeg",
      imageBase64: imageBase64Payload("data:image/jpeg;base64,AAAA"),
    });

    expect(result).toEqual({ success: true, fileId: "drv_a" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      sheet: "feedback",
      action: "upload_feedback_image",
      id: "fb_1",
      index: 0,
      mimeType: "image/jpeg",
      imageBase64: "AAAA",
    });
  });

  it("surfaces the server error when Apps Script rejects the image", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Ảnh vượt quá 1.5MB." }),
    }) as unknown as typeof fetch;

    const result = await uploadFeedbackImage({
      feedbackId: "fb_1",
      index: 1,
      mimeType: "image/png",
      imageBase64: "AAAA",
    });

    expect(result).toEqual({ success: false, error: "Ảnh vượt quá 1.5MB." });
  });

  it("hides internal Apps Script errors when the deployment is outdated", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Record with ID fb_1 not found" }),
    }) as unknown as typeof fetch;

    const result = await uploadFeedbackImage({
      feedbackId: "fb_1",
      index: 0,
      mimeType: "image/jpeg",
      imageBase64: "AAAA",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("Deploy phiên bản mới");
  });
});

describe("uploadReplyImage", () => {
  it("blocks the request when the admin key is missing", async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await uploadReplyImage({
      feedbackId: "fb_1",
      index: 0,
      mimeType: "image/jpeg",
      imageBase64: "AAAA",
      adminKey: "   ",
    });

    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts upload_reply_image with the trimmed admin key", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, fileId: "drv_reply_a" }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await uploadReplyImage({
      feedbackId: "fb_1",
      index: 0,
      mimeType: "image/png",
      imageBase64: "BBBB",
      adminKey: "  secret-admin  ",
    });

    expect(result).toEqual({ success: true, fileId: "drv_reply_a" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      sheet: "feedback",
      action: "upload_reply_image",
      id: "fb_1",
      index: 0,
      mimeType: "image/png",
      imageBase64: "BBBB",
      adminKey: "secret-admin",
    });
  });
});

describe("submitFeedback with images", () => {
  it("joins file ids and never falls back to an opaque request", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("CORS"));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const ok = await submitFeedback({
      id: "fb_1",
      name: "Minh Anh",
      type: "bug_report",
      content: "Xem ảnh đính kèm nhé",
      images: ["drv_a", "drv_b"],
    });

    expect(ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      id: "fb_1",
      images: "drv_a,drv_b",
    });
  });

  it("keeps the opaque fallback for text-only feedback", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("CORS"))
      .mockResolvedValueOnce({ ok: true });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const ok = await submitFeedback({
      id: "fb_2",
      name: "Minh Anh",
      type: "improvement",
      content: "Chỉ có chữ thôi",
    });

    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][1].mode).toBe("no-cors");
  });
});
