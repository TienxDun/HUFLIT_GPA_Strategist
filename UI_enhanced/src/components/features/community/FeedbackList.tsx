"use client";

import { memo } from "react";
import { Feedback } from "@/lib/api/feedback";
import { FeedbackCard } from "./FeedbackCard";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, RefreshCw } from "lucide-react";

interface FeedbackListProps {
  feedbacks: Feedback[];
  isLoading: boolean;
  onRefresh?: () => void;
  isAdminMode?: boolean;
  onReply?: (feedback: Feedback, reply: string) => Promise<boolean>;
  onDelete?: (feedback: Feedback) => Promise<boolean>;
}

export const FeedbackList = memo(
  ({ feedbacks, isLoading, onRefresh, isAdminMode = false, onReply, onDelete }: FeedbackListProps) => {
    if (isLoading && feedbacks.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 gap-3 opacity-60">
          <RefreshCw className="h-8 w-8 animate-spin text-slate-300 dark:text-slate-600" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-500">
            Đang tải dữ liệu...
          </span>
        </div>
      );
    }

    if (feedbacks.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 gap-4 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <MessageSquare className="h-8 w-8 text-slate-200 dark:text-slate-700" />
          <div className="text-center">
            <h4 className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-wider">Chưa có góp ý nào</h4>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-0 min-w-0 w-full flex-col gap-3 lg:h-full">
        <div className="flex shrink-0 items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-[0.2em]">
              Cộng đồng đóng góp
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              {feedbacks.length} ý kiến
            </span>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-300 dark:text-slate-500 hover:text-slate-500 dark:hover:text-slate-200 transition-all disabled:opacity-50 border-none cursor-pointer"
                aria-label="Làm mới danh sách góp ý"
              >
                <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0 lg:pr-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:scrollbar-thin lg:scrollbar-track-transparent lg:scrollbar-thumb-slate-200 dark:lg:scrollbar-thumb-slate-700">
          <AnimatePresence mode="popLayout">
            {feedbacks.map((fb, idx) => (
              <motion.div
                key={fb.id || `${fb.rowIndex ?? idx}-${fb.timestamp}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ 
                  duration: 0.2,
                  delay: Math.min(idx * 0.03, 0.2) 
                }}
                className="mb-3 last:mb-0"
              >
                <FeedbackCard
                  feedback={fb}
                  isAdminMode={isAdminMode}
                  onReply={onReply}
                  onDelete={onDelete}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  }
);

FeedbackList.displayName = "FeedbackList";
