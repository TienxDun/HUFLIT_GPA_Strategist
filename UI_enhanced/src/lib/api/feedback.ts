import type { PreparedImage } from "../image-attach";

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
  images?: string[];
  replyImages?: string[];
}

export interface VerifyAdminResult {
  success: boolean;
  error?: string;
}

export interface UploadImageResult {
  success: boolean;
  fileId?: string;
  error?: string;
}

export interface UploadFeedbackImagePayload {
  feedbackId: string;
  index: number;
  mimeType: string;
  imageBase64: string;
}

export interface UploadReplyImagePayload extends UploadFeedbackImagePayload {
  adminKey: string;
}

export interface ReplyFeedbackAttachments {
  keptImageIds?: string[];
  newImages?: PreparedImage[];
}

export interface FeedbackAttachment {
  dataUrl: string;
  mimeType: string;
}

export interface SendFeedbackInput {
  name: string;
  type: FeedbackType;
  content: string;
  images?: FeedbackAttachment[];
}

export interface SubmitFeedbackPayload {
  id?: string;
  name: string;
  type: FeedbackType;
  content: string;
  images?: string[];
}

export interface ReplyFeedbackPayload {
  id?: string;
  rowIndex?: number;
  timestamp?: string;
  content?: string;
  reply: string;
  replyImages?: string[];
  adminKey: string;
}

export interface ReplyFeedbackResult {
  success: boolean;
  reply?: string;
  replyAt?: string;
  replyImages?: string[];
  error?: string;
}

export interface DeleteFeedbackPayload {
  id?: string;
  adminKey: string;
}

export interface DeleteFeedbackResult {
  success: boolean;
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

function toImageIds(value: unknown): string[] {
  const parts = Array.isArray(value) ? value : toTrimmedString(value).split(",");
  return Array.from(new Set(parts.map(toTrimmedString).filter(Boolean)));
}

export function driveImageUrl(fileId: string, width = 1200): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=w${width}`;
}

export function createFeedbackId(): string {
  return `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeFeedbackItem(raw: Record<string, unknown>): Feedback {
  const rawType = toTrimmedString(raw.type) as FeedbackType;
  const type: FeedbackType = VALID_TYPES.includes(rawType) ? rawType : "other";
  const id = toTrimmedString(raw.id);
  const rowIndex = toOptionalPositiveInt(raw.rowIndex ?? raw.row_index);
  const reply = toTrimmedString(raw.reply);
  const replyAt = toTrimmedString(raw.replyAt ?? raw.reply_at);
  const images = toImageIds(raw.images ?? raw.image_ids);
  const replyImages = toImageIds(raw.replyImages ?? raw.reply_images);

  return {
    ...(id ? { id } : {}),
    ...(rowIndex !== undefined ? { rowIndex } : {}),
    name: toTrimmedString(raw.name) || "Ẩn danh",
    type,
    content: typeof raw.content === "string" ? raw.content : toTrimmedString(raw.content),
    timestamp: toTrimmedString(raw.timestamp),
    ...(reply ? { reply } : {}),
    ...(replyAt ? { replyAt } : {}),
    ...(images.length ? { images } : {}),
    ...(replyImages.length ? { replyImages } : {}),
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

async function uploadImage(
  action: string,
  payload: UploadFeedbackImagePayload,
  adminKey?: string
): Promise<UploadImageResult> {
  try {
    const body: Record<string, unknown> = {
      sheet: FEEDBACK_SHEET,
      action,
      id: payload.feedbackId,
      index: payload.index,
      mimeType: payload.mimeType,
      imageBase64: payload.imageBase64,
    };
    if (adminKey) body.adminKey = adminKey;

    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json().catch(() => null)) as
      | { success?: boolean; fileId?: string; error?: string }
      | null;

    if (!response.ok || !data?.success || !data.fileId) {
      const raw = data?.error || "";
      console.warn("Feedback image upload rejected:", raw);
      return {
        success: false,
        error: /invalid action|not found|missing /i.test(raw)
          ? "Apps Script chưa hỗ trợ tải ảnh, cần Deploy phiên bản mới cho Code.gs."
          : raw || "Apps Script không nhận ảnh.",
      };
    }

    return { success: true, fileId: data.fileId };
  } catch (error) {
    console.error("Error uploading feedback image:", error);
    return { success: false, error: "Lỗi kết nối khi tải ảnh lên." };
  }
}

export async function uploadFeedbackImage(
  payload: UploadFeedbackImagePayload
): Promise<UploadImageResult> {
  return uploadImage("upload_feedback_image", payload);
}

export async function uploadReplyImage(
  payload: UploadReplyImagePayload
): Promise<UploadImageResult> {
  const trimmedKey = payload.adminKey.trim();
  if (!trimmedKey) {
    return { success: false, error: "Bạn cần đăng nhập Admin để đính kèm ảnh phản hồi." };
  }
  return uploadImage("upload_reply_image", payload, trimmedKey);
}

export async function submitFeedback(feedback: SubmitFeedbackPayload): Promise<boolean> {
  const images = feedback.images ?? [];
  const payload = {
    sheet: FEEDBACK_SHEET,
    action: "create",
    id: feedback.id || createFeedbackId(),
    name: feedback.name || "Ẩn danh",
    type: feedback.type,
    content: feedback.content,
    timestamp: new Date().toLocaleString("vi-VN"),
    reply: "",
    reply_at: "",
    images: images.join(","),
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

  // Ảnh đã nằm trên Drive nên không được gửi mù: phải đọc được response để chắc chắn ghi dòng.
  if (images.length > 0) return false;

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
        reply_images: (payload.replyImages ?? []).join(","),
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
      replyImages?: unknown;
      reply_images?: unknown;
      error?: string;
    };

    if (!data?.success) {
      return {
        success: false,
        error: data?.error || "Phản hồi thất bại.",
      };
    }

    const replyImages = toImageIds(data.replyImages ?? data.reply_images);
    return {
      success: true,
      reply: typeof data.reply === "string" ? data.reply : payload.reply.trim(),
      replyAt: data.replyAt ?? data.reply_at ?? "",
      ...(replyImages.length ? { replyImages } : {}),
    };
  } catch (error) {
    console.error("Error replying to feedback:", error);
    return {
      success: false,
      error: "Lỗi kết nối server khi gửi phản hồi.",
    };
  }
}

export async function deleteFeedback(
  payload: DeleteFeedbackPayload
): Promise<DeleteFeedbackResult> {
  const trimmedKey = payload.adminKey.trim();
  if (!trimmedKey) {
    return { success: false, error: "Bạn cần đăng nhập Admin để xóa góp ý." };
  }

  if (!payload.id) {
    return {
      success: false,
      error: "Góp ý này chưa có ID trên Google Sheet nên không thể xóa.",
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
        action: "delete",
        id: payload.id,
        adminKey: trimmedKey,
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: "Không thể xóa góp ý trên Google Sheet.",
      };
    }

    const data = (await response.json()) as { success?: boolean; error?: string };
    if (!data?.success) {
      return {
        success: false,
        error: data?.error || "Xóa góp ý thất bại.",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error deleting feedback:", error);
    return {
      success: false,
      error: "Lỗi kết nối server khi xóa góp ý.",
    };
  }
}
