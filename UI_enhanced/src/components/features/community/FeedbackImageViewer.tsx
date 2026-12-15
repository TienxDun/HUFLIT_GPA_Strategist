"use client";

import { memo, useEffect } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { driveImageUrl } from "@/lib/api/feedback";

interface FeedbackImageViewerProps {
  fileIds: string[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

export const FeedbackImageViewer = memo(
  ({ fileIds, index, onIndexChange, onClose }: FeedbackImageViewerProps) => {
    const total = fileIds.length;
    const hasPrev = index > 0;
    const hasNext = index < total - 1;

    useEffect(() => {
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          // Nếu để lọt xuống, Dialog bên dưới cũng đóng theo.
          e.stopPropagation();
          onClose();
        } else if (e.key === "ArrowLeft" && index > 0) {
          onIndexChange(index - 1);
        } else if (e.key === "ArrowRight" && index < total - 1) {
          onIndexChange(index + 1);
        }
      };
      document.addEventListener("keydown", handleKey, true);
      return () => document.removeEventListener("keydown", handleKey, true);
    }, [index, total, onClose, onIndexChange]);

    if (typeof document === "undefined") return null;

    return createPortal(
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Xem ảnh đính kèm"
        onClick={onClose}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-3 sm:p-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng ảnh"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 active:scale-90"
        >
          <X className="h-4 w-4" />
        </button>

        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (hasPrev) onIndexChange(index - 1);
            }}
            disabled={!hasPrev}
            aria-label="Ảnh trước"
            className="absolute left-2 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-25 sm:left-4"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={driveImageUrl(fileIds[index], 1600)}
          alt={`Ảnh ${(index + 1).toString()}`}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[86dvh] w-auto max-w-full cursor-default rounded-xl object-contain shadow-2xl"
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (hasNext) onIndexChange(index + 1);
              }}
              disabled={!hasNext}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-25 sm:right-4"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>,
      document.body
    );
  }
);

FeedbackImageViewer.displayName = "FeedbackImageViewer";
