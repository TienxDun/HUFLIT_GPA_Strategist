export type FeedbackType =
  | "feature_request"
  | "bug_report"
  | "improvement"
  | "other"
  | "news"
  | "fanpage";

export interface Feedback {
  id?: string;
  rowIndex?: number;
  name: string;
  type: FeedbackType;
  content: string;
  timestamp: string;
  reply?: string;
  replyAt?: string;
}

export interface VerifyAdminResult {
  success: boolean;
  error?: string;
}

export interface ReplyFeedbackPayload {
  id?: string;
  rowIndex?: number;
  timestamp?: string;
  content?: string;
  reply: string;
  adminKey: string;
}

export interface ReplyFeedbackResult {
  success: boolean;
  reply?: string;
  replyAt?: string;
  error?: string;
}

const VALID_TYPES: readonly FeedbackType[] = [
  "feature_request",
  "bug_report",
  "improvement",
  "other",
  "news",
  "fanpage",
];

// Unified Google Apps Script API v2 endpoint (shared with News & Fanpages)
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz0PMdbHYh8obBIQ0EtuOWncVgUBteStWSSnqd68gMFP-VOvU-eN7i3zNafhkXuU8Y9/exec";
const FEEDBACK_SHEET = "feedback";

function toTrimmedString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function toOptionalPositiveInt(value: unknown): number | undefined {
  const num = typeof value === "number" ? value : Number(value);
  if (Number.isInteger(num) && num >= 1) return num;
  return undefined;
}

export function normalizeFeedbackItem(raw: Record<string, unknown>): Feedback {
  const rawType = toTrimmedString(raw.type) as FeedbackType;
  const type: FeedbackType = VALID_TYPES.includes(rawType) ? rawType : "other";
  const id = toTrimmedString(raw.id);
  const rowIndex = toOptionalPositiveInt(raw.rowIndex ?? raw.row_index);
  const reply = toTrimmedString(raw.reply);
  const replyAt = toTrimmedString(raw.replyAt ?? raw.reply_at);

  return {
    ...(id ? { id } : {}),
    ...(rowIndex !== undefined ? { rowIndex } : {}),
    name: toTrimmedString(raw.name) || "Ẩn danh",
    type,
    content: typeof raw.content === "string" ? raw.content : toTrimmedString(raw.content),
    timestamp: toTrimmedString(raw.timestamp),
    ...(reply ? { reply } : {}),
    ...(replyAt ? { replyAt } : {}),
  };
}

export async function fetchFeedbacks(): Promise<Feedback[]> {
  try {
    const url = `${GOOGLE_SCRIPT_URL}?sheet=${FEEDBACK_SHEET}&t=${Date.now()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch feedbacks");

    const data: unknown = await response.json();
    if (!Array.isArray(data)) return [];

    return data
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map(normalizeFeedbackItem)
      .reverse();
  } catch (error) {
    console.error("Error fetching feedbacks:", error);
    return [];
  }
}

export async function submitFeedback(
  feedback: Pick<Feedback, "name" | "type" | "content">
): Promise<boolean> {
  const payload = {
    sheet: FEEDBACK_SHEET,
    action: "create",
    id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...feedback,
    name: feedback.name || "Ẩn danh",
    timestamp: new Date().toLocaleString("vi-VN"),
    reply: "",
    reply_at: "",
  };

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      const data = (await response.json()) as { success?: boolean };
      return Boolean(data && data.success);
    }
  } catch (error) {
    console.warn("CORS/network error on feedback POST. Falling back to opaque request:", error);
  }

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify(payload),
    });
    return true;
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return false;
  }
}

export async function verifyAdminKey(adminKey: string): Promise<VerifyAdminResult> {
  const trimmedKey = adminKey.trim();
  if (!trimmedKey) {
    return { success: false, error: "Vui lòng nhập mã Admin." };
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify({
        action: "verify_admin",
        adminKey: trimmedKey,
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: "Không thể xác thực với server. Hãy kiểm tra lại bản deploy Apps Script.",
      };
    }

    const data = (await response.json()) as { success?: boolean; error?: string };
    if (!data?.success) {
      return {
        success: false,
        error: data?.error || "Mã Admin không chính xác.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error verifying admin key:", error);
    return {
      success: false,
      error: "Không kết nối được Apps Script (kiểm tra mạng hoặc deployment mới).",
    };
  }
}

export async function replyToFeedback(
  payload: ReplyFeedbackPayload
): Promise<ReplyFeedbackResult> {
  const trimmedKey = payload.adminKey.trim();
  if (!trimmedKey) {
    return { success: false, error: "Thiếu mã Admin để gửi phản hồi." };
  }

  if (!payload.id) {
    return {
      success: false,
      error: "Góp ý này chưa có ID trên Google Sheet nên không thể phản hồi.",
    };
  }

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify({
        sheet: FEEDBACK_SHEET,
        action: "reply",
        id: payload.id,
        reply: payload.reply.trim(),
        adminKey: trimmedKey,
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: "Không thể lưu phản hồi lên Google Sheet.",
      };
    }

    const data = (await response.json()) as {
      success?: boolean;
      reply?: string;
      replyAt?: string;
      reply_at?: string;
      error?: string;
    };

    if (!data?.success) {
      return {
        success: false,
        error: data?.error || "Phản hồi thất bại.",
      };
    }

    return {
      success: true,
      reply: typeof data.reply === "string" ? data.reply : payload.reply.trim(),
      replyAt: data.replyAt ?? data.reply_at ?? "",
    };
  } catch (error) {
    console.error("Error replying to feedback:", error);
    return {
      success: false,
      error: "Lỗi kết nối server khi gửi phản hồi.",
    };
  }
}
