import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addFanpage,
  addNews,
  deleteFanpage,
  deleteNews,
  updateFanpage,
  updateNews,
  type FanpageItem,
  type NewsItem,
} from "../../../lib/api/news";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

function okResponse() {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ success: true }),
  });
}

function sentBody(fetchMock: ReturnType<typeof vi.fn>) {
  return JSON.parse(String(fetchMock.mock.calls[0][1].body)) as Record<string, unknown>;
}

const newsPayload: Omit<NewsItem, "id" | "date"> = {
  title: "Học bổng K27",
  description: "Sinh viên nộp hồ sơ trước 30/12",
  facebookUrl: "https://www.facebook.com/huflit/posts/1",
  thumbnailUrl: "https://example.com/thumb.jpg",
  category: "scholarship",
};

const fanpagePayload: Omit<FanpageItem, "id" | "date"> = {
  name: "Đoàn – Hội Khoa CNTT",
  url: "https://www.facebook.com/huflit.fit",
  category: ["faculty"],
  description: "Kênh thông tin của Khoa",
};

describe("news/fanpage writes require a verified admin key", () => {
  it.each([
    ["addNews", () => addNews(newsPayload, "")],
    ["updateNews", () => updateNews("news_1", newsPayload, "   ")],
    ["deleteNews", () => deleteNews("news_1", "")],
    ["addFanpage", () => addFanpage(fanpagePayload, "")],
    ["updateFanpage", () => updateFanpage("page_1", fanpagePayload, "  ")],
    ["deleteFanpage", () => deleteFanpage("page_1", "")],
  ])("%s blocks the request when key is missing", async (_name, run) => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const res = await run();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(res.success).toBe(false);
    expect(res.error).toBe("Bạn cần đăng nhập Admin.");
  });

  it("sends the trimmed key with the create payload", async () => {
    const fetchMock = okResponse();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const res = await addFanpage(fanpagePayload, "  secret-admin  ");
    expect(res.success).toBe(true);
    expect(res.item?.id).toMatch(/^page_\d+_/);
    const body = sentBody(fetchMock);
    expect(body).toMatchObject({
      sheet: "fanpages",
      action: "create",
      adminKey: "secret-admin",
      category: "faculty",
    });
  });

  it("sends key with update and delete actions", async () => {
    const fetchMock = okResponse();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await updateNews("news_1", newsPayload, "secret-admin");
    expect(sentBody(fetchMock)).toMatchObject({
      sheet: "news",
      action: "update",
      id: "news_1",
      adminKey: "secret-admin",
    });

    await deleteFanpage("page_9", "secret-admin");
    expect(JSON.parse(String(fetchMock.mock.calls[1][1].body))).toMatchObject({
      sheet: "fanpages",
      action: "delete",
      id: "page_9",
      adminKey: "secret-admin",
    });
  });

  it("propagates the server rejection instead of reporting a fake success", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: false, error: "Mã Admin không chính xác." }),
    }) as unknown as typeof fetch;

    const res = await deleteNews("news_1", "wrong-key");
    expect(res).toEqual({ success: false, error: "Mã Admin không chính xác." });
  });

  it("reports failure when the network drops", async () => {
    globalThis.fetch = vi
      .fn()
      .mockRejectedValue(new Error("Failed to fetch")) as unknown as typeof fetch;

    const res = await addNews(newsPayload, "secret-admin");
    expect(res.success).toBe(false);
    expect(res.error).toBeTruthy();
    expect(res.item).toBeUndefined();
  });
});
