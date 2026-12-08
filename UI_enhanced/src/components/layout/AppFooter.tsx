"use client";

import React, { memo, useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { VisitorCount } from "./VisitorCount";
import { ChangelogDialog } from "./ChangelogDialog";
import { getLatestVersion } from "@/constants/changelog";

export const AppFooter = memo(() => {
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const latest = getLatestVersion();
  const regulationUrl =
    "https://portal.huflit.edu.vn/News/Detail/3208/Quy-che-dao-tao";

  return (
    <>
      <footer className="w-full mt-6 border-t border-slate-200/60 dark:border-slate-800/80 py-4 text-center px-4">
        <div className="max-w-[1074px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5 md:gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
          {/* Vế trái: Thông tin quy chế */}
          <p className="text-slate-600 dark:text-slate-300 font-medium text-center md:text-left flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-2">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="inline-block h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>Nguồn: Quy chế đào tạo HUFLIT (QĐ 476)</span>
            </span>
            <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">•</span>
            <a
              href={regulationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors font-semibold underline decoration-dotted"
            >
              Xem quy chế gốc
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </p>

          {/* Vế phải: Phiên bản & Lượt truy cập */}
          <div className="text-slate-500 dark:text-slate-400 shrink-0 flex flex-col md:flex-row items-center justify-center md:justify-end gap-1.5 md:gap-2">
            <button
              onClick={() => setIsChangelogOpen(true)}
              title="Nhấn để xem nhật ký cập nhật phiên bản"
              className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer group"
            >
              <span>Phiên bản</span>
              <span className="font-mono font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {latest.version}
              </span>
              <span className="text-slate-400 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-300 font-mono text-[10.5px]">
                ({latest.date})
              </span>
            </button>

            <span className="hidden md:inline text-slate-300 dark:text-slate-700" aria-hidden="true">•</span>

            <VisitorCount />
          </div>
        </div>
      </footer>

      <ChangelogDialog
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />
    </>
  );
});

AppFooter.displayName = "AppFooter";

