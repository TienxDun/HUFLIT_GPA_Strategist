"use client";

import { useRef, useState, memo } from "react";
import { Button } from "@/components/ui/button";
import { Send, User, ChevronDown, ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { SendFeedbackInput } from "@/lib/api/feedback";
import {
  MAX_FEEDBACK_IMAGES,
  PreparedImage,
  prepareFeedbackImage,
} from "@/lib/image-attach";

interface FeedbackFormProps {
  onSend: (data: SendFeedbackInput) => Promise<boolean>;
  isSubmitting: boolean;
  submitHint?: string;
}

export const FeedbackForm = memo(({ onSend, isSubmitting, submitHint }: FeedbackFormProps) => {
  const [formData, setFormData] = useState<Omit<SendFeedbackInput, "images">>({
    name: "",
    type: "improvement",
    content: "",
  });
  const [images, setImages] = useState<PreparedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const busy = isSubmitting || isProcessing;

  const handleFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;

    const room = MAX_FEEDBACK_IMAGES - images.length;
    if (room <= 0) {
      toast.error(`Chỉ đính kèm tối đa ${MAX_FEEDBACK_IMAGES} ảnh`);
      return;
    }

    setIsProcessing(true);
    const prepared: PreparedImage[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      try {
        prepared.push(await prepareFeedbackImage(file));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Không xử lý được ảnh");
      }
    }
    setImages((prev) => [...prev, ...prepared]);
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLFormElement>) => {
    if (busy) return;
    const pastedImages = Array.from(e.clipboardData?.items ?? [])
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
    if (pastedImages.length === 0) return;
    e.preventDefault();
    void handleFiles(pastedImages);
  };

  const removeImage = (key: string) => {
    setImages((prev) => prev.filter((img) => img.key !== key));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await onSend({ ...formData, images });
    if (success) {
      setFormData({ ...formData, content: "" });
      setImages([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} onPaste={handlePaste} className="min-w-0 space-y-2.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="group relative min-w-0">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-500 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors">
            <User className="h-3.5 w-3.5" />
          </div>
          <input
            type="text"
            placeholder="Tên (Ẩn danh)"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="h-9 w-full rounded-xl border border-slate-200/60 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 pl-9 pr-3 text-[13px] font-bold text-slate-700 dark:text-slate-100 shadow-sm dark:shadow-none outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-500 focus:border-blue-300 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900"
          />
        </div>

        <div className="group relative min-w-0">
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
            className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-slate-200/60 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 pl-3 pr-8 text-[13px] font-bold text-slate-700 dark:text-slate-100 shadow-sm dark:shadow-none outline-none transition-all focus:border-blue-300 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900"
          >
            <option value="improvement">Cải tiến</option>
            <option value="feature_request">Tính năng mới</option>
            <option value="bug_report">Báo lỗi</option>
            <option value="other">Khác</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-500 pointer-events-none group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors">
            <ChevronDown className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      <div className="relative group">
        <textarea
          placeholder="Nội dung đóng góp (tối thiểu 10 ký tự)..."
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          rows={2}
          className="max-h-28 min-h-[72px] w-full resize-none sm:resize-y rounded-xl border border-slate-200/60 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-3 text-[13px] font-medium text-slate-600 dark:text-slate-200 shadow-sm dark:shadow-none outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-500 focus:border-blue-300 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900"
        />
      </div>

      {images.length === 0 ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300/80 dark:border-slate-600 bg-slate-50/60 dark:bg-slate-900/40 text-[12px] font-bold text-slate-500 dark:text-slate-400 transition-colors hover:border-blue-400 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 disabled:opacity-40 cursor-pointer"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Đính kèm ảnh ({images.length}/{MAX_FEEDBACK_IMAGES})
        </button>
      ) : (
        <div className="flex items-center gap-2">
          {images.map((img, idx) => (
            <div
              key={img.key}
              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.dataUrl} alt={`Ảnh đính kèm ${idx + 1}`} className="h-full w-full object-cover" />
              <span className="absolute bottom-0 left-0 bg-black/55 px-1 text-[9px] font-bold leading-[14px] text-white tabular-nums">
                {Math.max(1, Math.round(img.bytes / 1024))}KB
              </span>
              <button
                type="button"
                onClick={() => removeImage(img.key)}
                disabled={busy}
                aria-label={`Xóa ảnh ${idx + 1}`}
                className="absolute right-0 top-0 flex h-5 w-5 cursor-pointer items-center justify-center bg-black/55 text-white transition-colors hover:bg-rose-600 disabled:opacity-50"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {images.length < MAX_FEEDBACK_IMAGES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              aria-label="Thêm ảnh"
              className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300/80 dark:border-slate-600 bg-slate-50/60 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 transition-colors hover:border-blue-400 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400 disabled:opacity-40"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      <Button
        type="submit"
        disabled={busy || formData.content.length < 10}
        className="h-10 w-full gap-2 rounded-xl bg-slate-900 dark:bg-blue-600 text-[12px] font-bold uppercase tracking-wider text-white transition-all hover:bg-slate-800 dark:hover:bg-blue-700 active:scale-[0.98] disabled:opacity-30 disabled:active:scale-100"
      >
        {busy ? (
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            <span>{submitHint || "Đang gửi..."}</span>
          </div>
        ) : (
          <>
            <Send className="h-3.5 w-3.5" />
            Gửi góp ý
          </>
        )}
      </Button>
    </form>
  );
});

FeedbackForm.displayName = "FeedbackForm";
