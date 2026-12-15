"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Feedback, ReplyFeedbackAttachments, driveImageUrl } from "@/lib/api/feedback";
import { MAX_FEEDBACK_IMAGES, PreparedImage, prepareFeedbackImage } from "@/lib/image-attach";
import { FeedbackImageViewer } from "./FeedbackImageViewer";
import { User, Bug, Lightbulb, Zap, HelpCircle, Check, Reply, Pencil, Trash2, ImagePlus, X } from "lucide-react";

interface FeedbackCardProps {
  feedback: Feedback;
  isAdminMode?: boolean;
  onReply?: (
    feedback: Feedback,
    reply: string,
    attachments?: ReplyFeedbackAttachments
  ) => Promise<boolean>;
  onDelete?: (feedback: Feedback) => Promise<boolean>;
}

export const FeedbackCard = memo(({ feedback, isAdminMode = false, onReply, onDelete }: FeedbackCardProps) => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const [isEditingReply, setIsEditingReply] = useState(false);
  const [replyDraft, setReplyDraft] = useState(feedback.reply ?? "");
  const [replyImages, setReplyImages] = useState<string[]>(feedback.replyImages ?? []);
  const [newReplyImages, setNewReplyImages] = useState<PreparedImage[]>([]);
  const [isProcessingReplyImages, setIsProcessingReplyImages] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [replyViewerIndex, setReplyViewerIndex] = useState<number | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<string[]>([]);
  const [brokenReplyImageIds, setBrokenReplyImageIds] = useState<string[]>([]);
  const replyFileInputRef = useRef<HTMLInputElement>(null);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const imageIds = (feedback.images ?? []).filter((id) => !brokenImageIds.includes(id));
  const replyImageIds = (feedback.replyImages ?? []).filter(
    (id) => !brokenReplyImageIds.includes(id)
  );
  const totalReplyImages = replyImages.length + newReplyImages.length;
  const isReplyBusy = isSaving || isProcessingReplyImages;

  useEffect(() => {
    const el = replyTextareaRef.current;
    if (!el || !isEditingReply) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [replyDraft, isEditingReply]);

  const getBadgeConfig = (type: string) => {
    switch (type) {
      case "feature_request":
        return { label: "Tính năng", color: "text-blue-500 bg-blue-50 border-blue-100/50 dark:text-blue-300 dark:bg-blue-500/15 dark:border-blue-500/25", icon: Zap };
      case "bug_report":
        return { label: "Báo lỗi", color: "text-rose-500 bg-rose-50 border-rose-100/50 dark:text-rose-300 dark:bg-rose-500/15 dark:border-rose-500/25", icon: Bug };
      case "improvement":
        return { label: "Cải tiến", color: "text-emerald-500 bg-emerald-50 border-emerald-100/50 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-500/25", icon: Lightbulb };
      default:
        return { label: "Khác", color: "text-slate-500 bg-slate-50 border-slate-100/50 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700", icon: HelpCircle };
    }
  };

  const config = getBadgeConfig(feedback.type);
  const Icon = config.icon;

  const handleOpenEditor = () => {
    setReplyDraft(feedback.reply ?? "");
    setReplyImages(feedback.replyImages ?? []);
    setNewReplyImages([]);
    setIsEditingReply(true);
  };

  const handleReplyFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;

    const room = MAX_FEEDBACK_IMAGES - replyImages.length - newReplyImages.length;
    if (room <= 0) {
      toast.error(`Chỉ đính kèm tối đa ${MAX_FEEDBACK_IMAGES} ảnh`);
      return;
    }

    setIsProcessingReplyImages(true);
    const prepared: PreparedImage[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      try {
        prepared.push(await prepareFeedbackImage(file));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Không xử lý được ảnh");
      }
    }
    setNewReplyImages((prev) => [...prev, ...prepared]);
    setIsProcessingReplyImages(false);
    if (replyFileInputRef.current) replyFileInputRef.current.value = "";
  };

  const handleReplyPaste = (e: React.ClipboardEvent<HTMLFormElement>) => {
    if (isReplyBusy) return;
    const pastedImages = Array.from(e.clipboardData?.items ?? [])
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
    if (pastedImages.length === 0) return;
    e.preventDefault();
    void handleReplyFiles(pastedImages);
  };

  const handleSaveReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onReply || !replyDraft.trim() || isReplyBusy) return;
    setIsSaving(true);
    const ok = await onReply(feedback, replyDraft.trim(), {
      keptImageIds: replyImages,
      newImages: newReplyImages,
    });
    setIsSaving(false);
    if (ok) {
      setIsEditingReply(false);
      setNewReplyImages([]);
    }
  };

  const handleClearReply = async () => {
    if (!onReply || isReplyBusy) return;
    setIsSaving(true);
    const ok = await onReply(feedback, "", { keptImageIds: [], newImages: [] });
    setIsSaving(false);
    if (ok) {
      setReplyDraft("");
      setReplyImages([]);
      setNewReplyImages([]);
      setIsEditingReply(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;
    if (!isConfirmingDelete) {
      setIsConfirmingDelete(true);
      return;
    }
    setIsDeleting(true);
    await onDelete(feedback);
    setIsDeleting(false);
    setIsConfirmingDelete(false);
  };

  const deleteControl = isAdminMode && onDelete ? (
    <button
      type="button"
      onClick={handleDelete}
      onBlur={() => {
        if (!isDeleting) setIsConfirmingDelete(false);
      }}
      disabled={isDeleting}
      aria-label={
        isConfirmingDelete
          ? `Xác nhận xóa góp ý của ${feedback.name}`
          : `Xóa góp ý của ${feedback.name}`
      }
      title={isConfirmingDelete ? "Bấm lại để xóa hẳn" : "Xóa góp ý này"}
      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
        isConfirmingDelete
          ? "bg-rose-600 text-white hover:bg-rose-700"
          : "text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800"
      }`}
    >
      <Trash2 className="h-2.5 w-2.5" />
      {isDeleting ? "Đang xóa..." : isConfirmingDelete ? "Xác nhận xóa" : "Xóa góp ý"}
    </button>
  ) : null;

  return (
    <div className="min-w-0 w-full overflow-hidden rounded-2xl border border-slate-200/75 dark:border-slate-800 bg-white dark:bg-slate-900/65 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:shadow-none transition-all duration-200 hover:border-slate-300/80 dark:hover:border-slate-700">
      {/* User Feedback Body */}
      <div className="p-3.5 sm:p-4">
        <div className="mb-2.5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/70 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
              <User className="h-4 w-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-[13px] font-bold text-slate-900 dark:text-slate-100 leading-tight truncate">
                {feedback.name}
              </span>
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 tracking-wide tabular-nums mt-0.5">
                {feedback.timestamp}
              </span>
            </div>
          </div>
          <div className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 ${config.color} text-[10px] font-bold tracking-tight`}>
            <Icon className="h-2.5 w-2.5" />
            {config.label}
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line break-words">
          {feedback.content}
        </p>

        {imageIds.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {imageIds.map((fileId, idx) => (
              <button
                key={fileId}
                type="button"
                onClick={() => setViewerIndex(idx)}
                aria-label={`Mở ảnh ${(idx + 1).toString()}`}
                className="h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700 transition-all duration-150 hover:border-blue-400 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 sm:h-[88px] sm:w-[88px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={driveImageUrl(fileId, 400)}
                  alt={`Ảnh đính kèm ${(idx + 1).toString()}`}
                  loading="lazy"
                  onError={() => setBrokenImageIds((prev) => [...prev, fileId])}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Flush Admin Reply Band */}
      {feedback.reply && !isEditingReply && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/75 dark:bg-slate-800/35 px-3.5 py-3 sm:px-4">
          <div className="flex items-start gap-2.5">
            <div className="relative shrink-0 mt-0.5">
              <Image
                src={`${basePath}/ava.jpg`}
                alt="Tiến Dũng"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-200/80 dark:ring-slate-700"
              />
              <span
                aria-label="Tác giả đã xác minh"
                className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-500 text-white ring-2 ring-slate-50 dark:ring-slate-900"
              >
                <Check className="h-2 w-2 stroke-[3]" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
                  <span className="text-[12.5px] font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    Tiến Dũng
                  </span>
                  <span className="rounded bg-slate-200/70 dark:bg-slate-700/70 px-1.5 py-[1px] text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    Tác giả
                  </span>
                  {feedback.replyAt && (
                    <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                      · {feedback.replyAt}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isAdminMode && onReply && (
                    <button
                      type="button"
                      onClick={handleOpenEditor}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                    >
                      <Pencil className="h-2.5 w-2.5" />
                      Sửa
                    </button>
                  )}
                  {deleteControl}
                </div>
              </div>

              <p className="mt-1 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line break-words">
                {feedback.reply}
              </p>

              {replyImageIds.length > 0 && (
                replyImageIds.length === 1 ? (
                  <button
                    type="button"
                    onClick={() => setReplyViewerIndex(0)}
                    aria-label="Mở ảnh phản hồi 1"
                    className="mt-2 block max-w-full cursor-pointer overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100/70 transition-all duration-150 hover:border-blue-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800/60"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={driveImageUrl(replyImageIds[0], 800)}
                      alt="Ảnh phản hồi 1"
                      loading="lazy"
                      onError={() => setBrokenReplyImageIds((prev) => [...prev, replyImageIds[0]])}
                      className="block max-h-[220px] w-auto max-w-full object-contain"
                    />
                  </button>
                ) : (
                  <div
                    className={`mt-2 grid gap-1.5 ${
                      replyImageIds.length === 2 ? "max-w-[300px] grid-cols-2" : "max-w-[300px] grid-cols-3"
                    }`}
                  >
                    {replyImageIds.map((fileId, idx) => (
                      <button
                        key={fileId}
                        type="button"
                        onClick={() => setReplyViewerIndex(idx)}
                        aria-label={`Mở ảnh phản hồi ${(idx + 1).toString()}`}
                        className="aspect-square w-full cursor-pointer overflow-hidden rounded-xl border border-slate-200/70 bg-slate-100/70 transition-all duration-150 hover:border-blue-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800/60"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={driveImageUrl(fileId, 400)}
                          alt={`Ảnh phản hồi ${(idx + 1).toString()}`}
                          loading="lazy"
                          onError={() => setBrokenReplyImageIds((prev) => [...prev, fileId])}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Empty-Reply Trigger */}
      {!feedback.reply && isAdminMode && !isEditingReply && (onReply || onDelete) && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 px-3.5 py-2 sm:px-4 flex items-center justify-between gap-2">
          <div>{deleteControl}</div>
          {onReply && (
            <button
              type="button"
              onClick={handleOpenEditor}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
            >
              <Reply className="h-3 w-3" />
              Phản hồi
            </button>
          )}
        </div>
      )}

      {/* Admin Inline Reply Editor Band */}
      {isAdminMode && onReply && isEditingReply && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/75 dark:bg-slate-800/35 px-3.5 py-3 sm:px-4">
          <form onSubmit={handleSaveReply} onPaste={handleReplyPaste} className="space-y-2">
            <input
              ref={replyFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => handleReplyFiles(e.target.files)}
            />
            <textarea
              ref={replyTextareaRef}
              rows={4}
              value={replyDraft}
              onChange={(e) => setReplyDraft(e.target.value)}
              placeholder="Nhập phản hồi của Tiến Dũng..."
              disabled={isSaving}
              autoFocus
              className="min-h-[104px] max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 resize-none"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {replyImages.map((fileId, idx) => (
                <div
                  key={fileId}
                  className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200/70 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={driveImageUrl(fileId, 200)}
                    alt={`Ảnh phản hồi ${(idx + 1).toString()}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setReplyImages((prev) => prev.filter((id) => id !== fileId))}
                    disabled={isReplyBusy}
                    aria-label={`Xóa ảnh phản hồi ${(idx + 1).toString()}`}
                    className="absolute right-0 top-0 flex h-4 w-4 cursor-pointer items-center justify-center bg-black/55 text-white transition-colors hover:bg-rose-600 disabled:opacity-50"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              {newReplyImages.map((img, idx) => (
                <div
                  key={img.key}
                  className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200/70 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.dataUrl}
                    alt={`Ảnh phản hồi mới ${(idx + 1).toString()}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-0 left-0 bg-black/55 px-1 text-[8px] font-bold leading-[12px] text-white tabular-nums">
                    {Math.max(1, Math.round(img.bytes / 1024))}KB
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewReplyImages((prev) => prev.filter((item) => item.key !== img.key))}
                    disabled={isReplyBusy}
                    aria-label={`Xóa ảnh phản hồi mới ${(idx + 1).toString()}`}
                    className="absolute right-0 top-0 flex h-4 w-4 cursor-pointer items-center justify-center bg-black/55 text-white transition-colors hover:bg-rose-600 disabled:opacity-50"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              {totalReplyImages < MAX_FEEDBACK_IMAGES && (
                <button
                  type="button"
                  onClick={() => replyFileInputRef.current?.click()}
                  disabled={isReplyBusy}
                  className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-slate-300/80 dark:border-slate-600 bg-white dark:bg-slate-900 px-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 transition-colors hover:border-blue-400 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 disabled:opacity-40"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {totalReplyImages === 0
                    ? `Đính kèm ảnh (0/${MAX_FEEDBACK_IMAGES})`
                    : "Thêm ảnh"}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div>
                {feedback.reply && (
                  <button
                    type="button"
                    onClick={handleClearReply}
                    disabled={isReplyBusy}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Xóa phản hồi
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsEditingReply(false)}
                  disabled={isReplyBusy}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isReplyBusy || !replyDraft.trim()}
                  className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1 text-[11px] font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSaving
                    ? "Đang lưu..."
                    : isProcessingReplyImages
                      ? "Đang xử lý ảnh..."
                      : "Lưu phản hồi"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
      {viewerIndex !== null && imageIds.length > 0 && (
        <FeedbackImageViewer
          fileIds={imageIds}
          index={Math.min(viewerIndex, imageIds.length - 1)}
          onIndexChange={setViewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
      {replyViewerIndex !== null && replyImageIds.length > 0 && (
        <FeedbackImageViewer
          fileIds={replyImageIds}
          index={Math.min(replyViewerIndex, replyImageIds.length - 1)}
          onIndexChange={setReplyViewerIndex}
          onClose={() => setReplyViewerIndex(null)}
        />
      )}
    </div>
  );
});

FeedbackCard.displayName = "FeedbackCard";
