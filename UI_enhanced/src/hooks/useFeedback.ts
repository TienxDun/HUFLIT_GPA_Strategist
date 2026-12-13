"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Feedback,
  fetchFeedbacks,
  replyToFeedback,
  submitFeedback,
  verifyAdminKey,
} from "@/lib/api/feedback";
import { toast } from "sonner";

const ADMIN_KEY_STORAGE = "huflit_feedback_admin_key";

function isSameFeedback(a: Feedback, b: Feedback): boolean {
  if (a.id && b.id) return a.id === b.id;
  if (a.rowIndex !== undefined && b.rowIndex !== undefined) {
    return a.rowIndex === b.rowIndex;
  }
  return a.timestamp === b.timestamp && a.content === b.content;
}

export function useFeedback() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ADMIN_KEY_STORAGE);
      if (saved) setAdminKey(saved);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  const loadFeedbacks = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchFeedbacks();
      // Filter out news type items
      const filtered = data.filter((item) => item.type !== "news");
      setFeedbacks(filtered);
    } catch (error) {
      console.error("Failed to load feedbacks", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeedbacks();
  }, [loadFeedbacks]);

  const sendFeedback = useCallback(
    async (data: Pick<Feedback, "name" | "type" | "content">) => {
      if (!data.content || data.content.length < 10) {
        toast.error("Nội dung góp ý phải có ít nhất 10 ký tự");
        return false;
      }

      setIsSubmitting(true);
      try {
        const success = await submitFeedback(data);
        if (success) {
          toast.success("Cảm ơn bạn đã đóng góp ý kiến!");
          setTimeout(loadFeedbacks, 1000);
          return true;
        }
        toast.error("Có lỗi xảy ra khi gửi góp ý. Vui lòng thử lại sau.");
        return false;
      } catch {
        toast.error("Lỗi kết nối server");
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadFeedbacks]
  );

  const loginAdmin = useCallback(async (key: string) => {
    const trimmed = key.trim();
    if (!trimmed) {
      toast.error("Vui lòng nhập mã Admin");
      return false;
    }

    setIsVerifyingAdmin(true);
    try {
      const res = await verifyAdminKey(trimmed);
      if (res.success) {
        setAdminKey(trimmed);
        try {
          sessionStorage.setItem(ADMIN_KEY_STORAGE, trimmed);
        } catch {
          // Ignore storage errors
        }
        toast.success("Đã bật chế độ Admin");
        return true;
      }
      toast.error(res.error || "Mã Admin không chính xác");
      return false;
    } finally {
      setIsVerifyingAdmin(false);
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminKey("");
    try {
      sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {
      // Ignore storage errors
    }
    toast.info("Đã thoát chế độ Admin");
  }, []);

  const replyFeedback = useCallback(
    async (target: Feedback, replyText: string) => {
      if (!adminKey) {
        toast.error("Bạn cần bật chế độ Admin trước khi phản hồi");
        return false;
      }

      const res = await replyToFeedback({
        id: target.id,
        rowIndex: target.rowIndex,
        timestamp: target.timestamp,
        content: target.content,
        reply: replyText,
        adminKey,
      });

      if (res.success) {
        const nextReply = res.reply ?? replyText.trim();
        const nextReplyAt = res.replyAt ?? "";
        setFeedbacks((prev) =>
          prev.map((item) =>
            isSameFeedback(item, target)
              ? {
                  ...item,
                  reply: nextReply || undefined,
                  replyAt: nextReply ? nextReplyAt || item.replyAt : undefined,
                }
              : item
          )
        );
        toast.success(nextReply ? "Đã gửi phản hồi!" : "Đã xóa phản hồi");
        setTimeout(loadFeedbacks, 800);
        return true;
      }

      toast.error(res.error || "Không thể gửi phản hồi");
      return false;
    },
    [adminKey, loadFeedbacks]
  );

  return {
    feedbacks,
    isLoading,
    isSubmitting,
    isAdminMode: Boolean(adminKey),
    isVerifyingAdmin,
    sendFeedback,
    refreshFeedbacks: loadFeedbacks,
    loginAdmin,
    logoutAdmin,
    replyFeedback,
  };
}
