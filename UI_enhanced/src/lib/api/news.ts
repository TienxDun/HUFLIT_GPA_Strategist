// News & Fanpages API layer — v2
// Schema: 2 dedicated Google Sheets (News, Fanpages) with fixed columns.
// Real UPDATE/DELETE by ID via Apps Script. No JSON blobs, no action-replay.

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz0PMdbHYh8obBIQ0EtuOWncVgUBteStWSSnqd68gMFP-VOvU-eN7i3zNafhkXuU8Y9/exec";
// ── Public types ──────────────────────────────────────────────────────────────

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  facebookUrl: string;
  thumbnailUrl: string;
  category: "announcement" | "scholarship" | "activity" | "other";
  date: string; // display-ready created_at string
}

export type FanpageCategory = "school" | "union" | "faculty" | "club" | "other";

export interface FanpageItem {
  id: string;
  name: string;
  url: string;
  category: FanpageCategory[];
  description: string;
  date: string; // display-ready created_at string
}

// ── Internal raw shapes (mirror Google Sheet column order) ────────────────────

interface RawNewsRow {
  id: string;
  title: string;
  description: string;
  facebook_url: string;
  thumbnail_url: string;
  category: string;
  created_at: string;
}

interface RawFanpageRow {
  id: string;
  name: string;
  url: string;
  category: string;
  description: string;
  created_at?: string;
}

// ── Transport helpers ─────────────────────────────────────────────────────────

async function apiFetch<T>(sheet: string): Promise<T[]> {
  const url = `${GOOGLE_SCRIPT_URL}?sheet=${sheet}&t=${Date.now()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed for sheet: ${sheet}`);
  return res.json();
}

export interface WriteResult {
  success: boolean;
  error?: string;
}

async function apiPost(body: Record<string, unknown>): Promise<WriteResult> {
  try {
    const res = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(body),
    });

    const data = (await res.json().catch(() => null)) as
      | { success?: boolean; error?: string }
      | null;

    if (res.ok && data?.success) return { success: true };
    return { success: false, error: data?.error || "Apps Script từ chối yêu cầu." };
  } catch (error) {
    console.error("Apps Script POST failed:", error);
    return { success: false, error: "Không kết nối được Apps Script." };
  }
}

// Mọi thao tác ghi news/fanpages đều phải có mã Admin đã được server xác minh
async function adminPost(adminKey: string, body: Record<string, unknown>): Promise<WriteResult> {
  const trimmed = adminKey.trim();
  if (!trimmed) return { success: false, error: "Bạn cần đăng nhập Admin." };
  return apiPost({ ...body, adminKey: trimmed });
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
}

function getCreatedAt(rawDate: string | undefined, id: string): string {
  if (rawDate) return rawDate;

  const timestamp = id.match(/^[a-z]+_(\d+)_/)?.[1];
  if (!timestamp) return "";

  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("vi-VN", { hour12: false });
}

// ── News CRUD ─────────────────────────────────────────────────────────────────

export async function fetchNews(): Promise<NewsItem[]> {
  try {
    const rows = await apiFetch<RawNewsRow>("news");
    return rows
      .filter((r) => r.id && r.title) // guard: skip invalid/old-format rows
      .map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description || "",
        facebookUrl: r.facebook_url || "",
        thumbnailUrl: r.thumbnail_url || "",
        category: (r.category as NewsItem["category"]) || "other",
        date: getCreatedAt(r.created_at, r.id),
      }))
      .reverse();
  } catch (error) {
    console.error("fetchNews error:", error);
    return [];
  }
}

export interface CreateResult<T> extends WriteResult {
  item?: T;
}

export async function addNews(
  item: Omit<NewsItem, "id" | "date">,
  adminKey: string
): Promise<CreateResult<NewsItem>> {
  const id = generateId("news");
  const createdAt = new Date().toLocaleString("vi-VN");

  const res = await adminPost(adminKey, {
    sheet: "news",
    action: "create",
    id,
    title: item.title,
    description: item.description,
    facebook_url: item.facebookUrl,
    thumbnail_url: item.thumbnailUrl,
    category: item.category,
    created_at: createdAt,
  });

  return res.success ? { ...res, item: { ...item, id, date: createdAt } } : res;
}

export function updateNews(
  id: string,
  item: Omit<NewsItem, "id" | "date">,
  adminKey: string
): Promise<WriteResult> {
  return adminPost(adminKey, {
    sheet: "news",
    action: "update",
    id,
    title: item.title,
    description: item.description,
    facebook_url: item.facebookUrl,
    thumbnail_url: item.thumbnailUrl,
    category: item.category,
  });
}

export function deleteNews(id: string, adminKey: string): Promise<WriteResult> {
  return adminPost(adminKey, { sheet: "news", action: "delete", id });
}

// ── Fanpages CRUD ─────────────────────────────────────────────────────────────

export async function fetchFanpages(): Promise<FanpageItem[]> {
  try {
    const rows = await apiFetch<RawFanpageRow>("fanpages");
    return rows
      .filter((r) => r.id && r.name) // guard: skip invalid/old-format rows
      .map((r) => {
        let categoriesList: FanpageCategory[] = [];
        if (r.category) {
          categoriesList = r.category
            .split(",")
            .map((c) => c.trim() as FanpageCategory)
            .filter((c) => c);
        }
        if (categoriesList.length === 0) {
          categoriesList = ["other"];
        }

        return {
          id: r.id,
          name: r.name,
          url: r.url || "",
          category: categoriesList,
          description: r.description || "",
          date: getCreatedAt(r.created_at, r.id),
        };
      })
      .reverse();
  } catch (error) {
    console.error("fetchFanpages error:", error);
    return [];
  }
}


export async function addFanpage(
  item: Omit<FanpageItem, "id" | "date">,
  adminKey: string
): Promise<CreateResult<FanpageItem>> {
  const id = generateId("page");
  const createdAt = new Date().toLocaleString("vi-VN");

  const res = await adminPost(adminKey, {
    sheet: "fanpages",
    action: "create",
    id,
    name: item.name,
    url: item.url,
    category: item.category.join(","),
    description: item.description,
    created_at: createdAt,
  });

  return res.success ? { ...res, item: { ...item, id, date: createdAt } } : res;
}

export function updateFanpage(
  id: string,
  item: Omit<FanpageItem, "id" | "date">,
  adminKey: string
): Promise<WriteResult> {
  return adminPost(adminKey, {
    sheet: "fanpages",
    action: "update",
    id,
    name: item.name,
    url: item.url,
    category: item.category.join(","),
    description: item.description,
  });
}

export function deleteFanpage(id: string, adminKey: string): Promise<WriteResult> {
  return adminPost(adminKey, { sheet: "fanpages", action: "delete", id });
}
