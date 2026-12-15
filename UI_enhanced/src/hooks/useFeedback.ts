"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Feedback,
  ReplyFeedbackAttachments,
  SendFeedbackInput,
  createFeedbackId,
  deleteFeedback,
  fetchFeedbacks,
  replyToFeedback,
  submitFeedback,
  uploadFeedbackImage,
  uploadReplyImage,
} from "@/lib/api/feedback";
import { MAX_FEEDBACK_IMAGES, imageBase64Payload } from "@/lib/image-attach";
import { useAdminSession } from "@/hooks/useAdminSession";
import { toast } from "sonner";

function isSameFeedback(a: Feedback, b: Feedback): boolean {
  if (a.id && b.id) return a.id === b.id;
  if (a.rowIndex !== undefined && b.rowIndex !== undefined) {
    return a.rowIndex === b.rowIndex;
  }
  return a.timestamp === b.timestamp && a.content === b.content;
}

export function useFeedback() {
  const { isAdmin, adminKey, isVerifying, login, logout } = useAdminSession();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitHint, setSubmitHint] = useState("");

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
    async (data: SendFeedbackInput) => {
      if (!data.content || data.content.length < 10) {
        toast.error("Nội dung góp ý phải có ít nhất 10 ký tự");
        return false;
      }

      const images = data.images ?? [];
      if (images.length > MAX_FEEDBACK_IMAGES) {
        toast.error(`Chỉ đính kèm tối đa ${MAX_FEEDBACK_IMAGES} ảnh`);
        return false;
      }

      setIsSubmitting(true);
      try {
        const feedbackId = createFeedbackId();
        const fileIds: string[] = [];

        for (let i = 0; i < images.length; i++) {
          setSubmitHint(`Đang tải ảnh ${i + 1}/${images.length}...`);
          const uploaded = await uploadFeedbackImage({
            feedbackId,
            index: i,
            mimeType: images[i].mimeType,
            imageBase64: imageBase64Payload(images[i].dataUrl),
          });

          if (!uploaded.fileId) {
            toast.error(uploaded.error || `Không tải được ảnh ${i + 1}. Vui lòng thử lại.`);
            return false;
          }
          fileIds.push(uploaded.fileId);
        }

        setSubmitHint(images.length > 0 ? "Đang lưu góp ý..." : "");
        const success = await submitFeedback({
          id: feedbackId,
          name: data.name,
          type: data.type,
          content: data.content,
          images: fileIds,
        });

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
        setSubmitHint("");
      }
    },
    [loadFeedbacks]
  );

  const replyFeedback = useCallback(
    async (target: Feedback, replyText: string, attachments?: ReplyFeedbackAttachments) => {
      if (!adminKey) {
        toast.error("Bạn cần bật chế độ Admin trước khi phản hồi");
        return false;
      }
      if (!target.id) {
        toast.error("Góp ý này chưa có ID trên Google Sheet nên không thể phản hồi.");
        return false;
      }

      const trimmedReply = replyText.trim();
      const keptImageIds = trimmedReply ? (attachments?.keptImageIds ?? []) : [];
      const newImages = trimmedReply ? (attachments?.newImages ?? []) : [];
      if (keptImageIds.length + newImages.length > MAX_FEEDBACK_IMAGES) {
        toast.error(`Chỉ đính kèm tối đa ${MAX_FEEDBACK_IMAGES} ảnh`);
        return false;
      }

      const uploadedIds: string[] = [];
      for (let i = 0; i < newImages.length; i++) {
        const uploaded = await uploadReplyImage({
          feedbackId: target.id,
          index: keptImageIds.length + i,
          mimeType: newImages[i].mimeType,
          imageBase64: imageBase64Payload(newImages[i].dataUrl),
          adminKey,
        });
        if (!uploaded.fileId) {
          toast.error(uploaded.error || `Không tải được ảnh ${i + 1}. Vui lòng thử lại.`);
          return false;
        }
        uploadedIds.push(uploaded.fileId);
      }

      const replyImages = trimmedReply ? [...keptImageIds, ...uploadedIds] : [];
      const res = await replyToFeedback({
        id: target.id,
        rowIndex: target.rowIndex,
        timestamp: target.timestamp,
        content: target.content,
        reply: replyText,
        replyImages,
        adminKey,
      });

      if (res.success) {
        const nextReply = res.reply ?? trimmedReply;
        const nextReplyAt = res.replyAt ?? "";
        const nextReplyImages = nextReply ? (res.replyImages ?? replyImages) : [];
        setFeedbacks((prev) =>
          prev.map((item) =>
            isSameFeedback(item, target)
              ? {
                  ...item,
                  reply: nextReply || undefined,
                  replyAt: nextReply ? nextReplyAt || item.replyAt : undefined,
                  replyImages: nextReply && nextReplyImages.length ? nextReplyImages : undefined,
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

  const removeFeedback = useCallback(
    async (target: Feedback) => {
      if (!adminKey) {
        toast.error("Bạn cần bật chế độ Admin trước khi xóa góp ý");
        return false;
      }

      const res = await deleteFeedback({ id: target.id, adminKey });
      if (res.success) {
        setFeedbacks((prev) => prev.filter((item) => !isSameFeedback(item, target)));
        toast.success("Đã xóa góp ý!");
        return true;
      }

      toast.error(res.error || "Không thể xóa góp ý");
      return false;
    },
    [adminKey]
  );

  return {
    feedbacks,
    isLoading,
    isSubmitting,
    submitHint,
    isAdminMode: isAdmin,
    isVerifyingAdmin: isVerifying,
    sendFeedback,
    refreshFeedbacks: loadFeedbacks,
    loginAdmin: login,
    logoutAdmin: logout,
    replyFeedback,
    removeFeedback,
  };
}
