"use client";

import { 
  Dialog, 
  DialogContent, 
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { Lock, LogOut, MessageSquare, ShieldCheck, X } from "lucide-react";
import { memo, useState } from "react";
import { FeedbackForm } from "./FeedbackForm";
import { FeedbackList } from "./FeedbackList";
import { useFeedback } from "@/hooks/useFeedback";

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackDialog = memo(({ isOpen, onClose }: FeedbackDialogProps) => {
  const {
    feedbacks,
    isLoading,
    isSubmitting,
    submitHint,
    isAdminMode,
    isVerifyingAdmin,
    sendFeedback,
    refreshFeedbacks,
    loginAdmin,
    logoutAdmin,
    replyFeedback,
    removeFeedback,
  } = useFeedback();

  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminKeyInput, setAdminKeyInput] = useState("");

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await loginAdmin(adminKeyInput);
    if (ok) {
      setAdminKeyInput("");
      setShowAdminPrompt(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent 
        showCloseButton={false} 
        className="flex h-[min(92dvh,760px)] w-[calc(100vw-1.5rem)] sm:w-[95vw] max-w-[960px] flex-col gap-0 overflow-hidden rounded-[24px] sm:rounded-[28px] border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-card p-0 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-2xl"
      >
        <div className="relative shrink-0 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-4 py-3.5 sm:px-6 sm:py-4">
          <DialogClose 
            render={
              <button 
                className="absolute right-3.5 sm:right-4 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-300 transition-all hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-90"
              />
            }
          >
            <X className="h-4 w-4" />
          </DialogClose>
          
          <div className="relative z-10 flex min-w-0 items-center gap-3 pr-11 sm:pr-12">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 dark:border-blue-500/25 bg-blue-500/10 dark:bg-blue-500/15">
              <MessageSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="truncate text-base sm:text-lg font-black leading-tight tracking-tight text-slate-800 dark:text-slate-100">
                Góp ý & Cộng đồng
              </DialogTitle>
              <div className="mt-0.5 flex items-center gap-1.5">
                <div className="h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                <p className="truncate text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  HUFLIT GPA Strategist
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 min-h-0 min-w-0 flex-1 gap-4 overflow-y-auto overflow-x-hidden px-4 py-3.5 sm:px-6 sm:py-4 lg:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.18fr)] lg:grid-rows-1 lg:overflow-hidden">
          <section className="min-w-0 shrink-0 space-y-2.5 sm:space-y-3 lg:min-h-0">
            <div className="flex items-center gap-2">
              <div className="h-4 w-1 rounded-full bg-blue-500" />
              <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em]">
                Gửi góp ý mới
              </h3>
            </div>
            <FeedbackForm
              onSend={sendFeedback}
              isSubmitting={isSubmitting}
              submitHint={submitHint}
            />
          </section>

          <section className="relative min-h-0 min-w-0 lg:overflow-hidden">
            <FeedbackList 
              feedbacks={feedbacks} 
              isLoading={isLoading} 
              onRefresh={refreshFeedbacks}
              isAdminMode={isAdminMode}
              onReply={replyFeedback}
              onDelete={removeFeedback}
            />
          </section>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 px-4 py-2.5 sm:px-6">
          <span className="text-[9px] font-black text-slate-300 dark:text-slate-500 uppercase tracking-[0.2em]">
            Phát triển bởi <span className="text-slate-400 dark:text-slate-400">Tiến Dũng (TienxDun)</span>
          </span>

          <div className={showAdminPrompt && !isAdminMode ? "flex w-full sm:w-auto items-center gap-2" : "flex items-center gap-2 shrink-0"}>
            {isAdminMode ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Thoát chế độ Admin"
                >
                  <LogOut className="h-3 w-3" />
                  Thoát
                </button>
              </div>
            ) : showAdminPrompt ? (
              <form onSubmit={handleAdminSubmit} className="flex w-full sm:w-auto items-center gap-1.5">
                <input
                  type="password"
                  value={adminKeyInput}
                  onChange={(e) => setAdminKeyInput(e.target.value)}
                  placeholder="Nhập mã Admin..."
                  autoFocus
                  disabled={isVerifyingAdmin}
                  className="h-7 min-w-0 flex-1 sm:w-44 sm:flex-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isVerifyingAdmin || !adminKeyInput.trim()}
                  className="h-7 rounded-lg bg-blue-600 hover:bg-blue-700 px-2.5 text-[11px] font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isVerifyingAdmin ? "..." : "Xác nhận"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminPrompt(false);
                    setAdminKeyInput("");
                  }}
                  disabled={isVerifyingAdmin}
                  className="h-7 rounded-lg px-2 text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                >
                  Hủy
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdminPrompt(true)}
                aria-label="Đăng nhập chế độ Admin để phản hồi góp ý"
                title="Chế độ Admin"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Lock className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});

FeedbackDialog.displayName = "FeedbackDialog";
