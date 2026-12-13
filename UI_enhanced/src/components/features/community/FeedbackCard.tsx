"use client";

import { memo, useState } from "react";
import Image from "next/image";
import { Feedback } from "@/lib/api/feedback";
import { User, Bug, Lightbulb, Zap, HelpCircle, Check, Reply, Trash2 } from "lucide-react";

interface FeedbackCardProps {
  feedback: Feedback;
  isAdminMode?: boolean;
  onReply?: (feedback: Feedback, reply: string) => Promise<boolean>;
}

export const FeedbackCard = memo(({ feedback, isAdminMode = false, onReply }: FeedbackCardProps) => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const [isEditingReply, setIsEditingReply] = useState(false);
  const [replyDraft, setReplyDraft] = useState(feedback.reply ?? "");
  const [isSaving, setIsSaving] = useState(false);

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
    setIsEditingReply(true);
  };

  const handleSaveReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onReply || !replyDraft.trim() || isSaving) return;
    setIsSaving(true);
    const ok = await onReply(feedback, replyDraft.trim());
    setIsSaving(false);
    if (ok) {
      setIsEditingReply(false);
    }
  };

  const handleClearReply = async () => {
    if (!onReply || isSaving) return;
    setIsSaving(true);
    const ok = await onReply(feedback, "");
    setIsSaving(false);
    if (ok) {
      setReplyDraft("");
      setIsEditingReply(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-3 shadow-sm dark:shadow-none transition-all duration-300 hover:shadow-md dark:hover:border-slate-700">
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-300 dark:text-slate-500">
            <User className="h-4 w-4" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-[13px] font-bold text-slate-700 dark:text-slate-200 leading-tight">{feedback.name}</span>
            <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">{feedback.timestamp}</span>
          </div>
        </div>
        <div className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 ${config.color} text-[9px] font-bold tracking-tight`}>
          <Icon className="h-2.5 w-2.5" />
          {config.label}
        </div>
      </div>

      <p className="text-[13px] font-medium leading-relaxed text-slate-500 dark:text-slate-300 whitespace-pre-line">
        {feedback.content}
      </p>

      {/* Admin Reply Box */}
      {feedback.reply && (
        <div className="mt-2.5 rounded-xl border border-blue-100/80 dark:border-blue-500/20 border-l-2 border-l-blue-500 dark:border-l-blue-400 bg-blue-50/45 dark:bg-blue-950/30 p-2.5">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Image
                src={`${basePath}/ava.jpg`}
                alt="Tiến Dũng"
                width={20}
                height={20}
                className="h-5 w-5 rounded-full object-cover shrink-0 ring-1 ring-blue-200 dark:ring-blue-500/30"
              />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                Tiến Dũng
              </span>
              <span
                aria-label="Đã xác minh"
                className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white"
              >
                <Check className="h-2 w-2 stroke-[3]" />
              </span>
              <span className="rounded-md bg-blue-100/80 dark:bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 dark:text-blue-300 shrink-0">
                Admin
              </span>
            </div>
            {feedback.replyAt && (
              <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                {feedback.replyAt}
              </span>
            )}
          </div>
          <p className="text-[12px] font-medium leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
            {feedback.reply}
          </p>
        </div>
      )}

      {/* Admin Inline Reply Controls */}
      {isAdminMode && onReply && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {!isEditingReply ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleOpenEditor}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
              >
                <Reply className="h-3 w-3" />
                {feedback.reply ? "Sửa phản hồi" : "Phản hồi"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveReply} className="space-y-2">
              <textarea
                rows={2}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Nhập phản hồi của Tiến Dũng..."
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/15 resize-none"
              />
              <div className="flex items-center justify-between gap-2">
                <div>
                  {feedback.reply && (
                    <button
                      type="button"
                      onClick={handleClearReply}
                      disabled={isSaving}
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
                    disabled={isSaving}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || !replyDraft.trim()}
                    className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1 text-[11px] font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? "Đang lưu..." : "Lưu phản hồi"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
});

FeedbackCard.displayName = "FeedbackCard";
