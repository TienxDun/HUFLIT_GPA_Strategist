"use client";

import { motion } from "framer-motion";
import { Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import PortalImportDialog from "./PortalImportDialog";

interface WelcomeGuideProps {
  onAddSemester: () => void;
  onImportPortal: (text: string) => void;
}

export function WelcomeGuide({ onAddSemester, onImportPortal }: WelcomeGuideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-3.5 sm:space-y-5 flex flex-col"
    >
      {/* Header card with welcome message */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl shadow-slate-100/50">
        <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-blue-500/5 blur-2xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 h-36 w-36 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />

        <div className="flex flex-col items-center text-center space-y-2.5 sm:space-y-3 relative z-10">
          <h3 className="text-lg sm:text-2xl font-extrabold text-slate-800 tracking-tight leading-snug">
            Tính điểm GPA &amp; Lập lộ trình học tập
          </h3>
          <p className="text-[12px] sm:text-[15px] font-medium leading-relaxed text-slate-500 max-w-2xl">
            Chọn 1 trong 2 cách bên dưới để nạp bảng điểm và theo dõi GPA tích lũy.
          </p>
        </div>
      </div>

      {/* Pathways Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {/* Pathway 1: Import from Portal */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-3xl border border-blue-200 bg-gradient-to-b from-blue-50/60 to-white p-4 sm:p-5 shadow-lg shadow-blue-500/10 relative overflow-hidden"
        >
          <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-0.5 text-[10px] font-black text-white uppercase tracking-wider">
                Cách 1: Đồng bộ Portal
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                Khuyên dùng
              </span>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-[15px] sm:text-base font-extrabold text-slate-800">
                Nhập dữ liệu tự động từ Portal
              </h4>
              <p className="text-[12px] sm:text-[13px] font-medium leading-relaxed text-slate-500">
                Tự động điền toàn bộ học kỳ và môn học có sẵn trên Portal trường mà không cần nhập tay từng môn.
              </p>
            </div>
          </div>

          <div className="pt-4 z-10">
            <PortalImportDialog onImport={onImportPortal} triggerVariant="primary" />
          </div>
        </motion.div>

        {/* Pathway 2: Manual entry */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-50/50 to-white p-4 sm:p-5 shadow-lg shadow-slate-100/30 relative overflow-hidden"
        >
          <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-slate-500/5 blur-xl pointer-events-none" />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-0.5 text-[10px] font-black text-slate-700 uppercase tracking-wider">
                Cách 2: Nhập thủ công
              </span>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-[15px] sm:text-base font-extrabold text-slate-800">
                Tạo học kỳ &amp; Tự điền điểm
              </h4>
              <p className="text-[12px] sm:text-[13px] font-medium leading-relaxed text-slate-500">
                Tự thêm học kỳ mới và thử điểm giả lập từng môn để xem GPA tích lũy dự kiến.
              </p>
            </div>
          </div>

          <div className="pt-4 z-10">
            <Button
              onClick={onAddSemester}
              variant="outline"
              className="w-full h-11 border-slate-300 font-bold hover:bg-slate-50 transition-all rounded-xl text-sm cursor-pointer text-slate-700 hover:text-slate-900 shadow-sm"
            >
              <span>Thêm học kỳ &amp; Nhập thủ công</span>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Helpful Quick Tip Card */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 sm:p-4 flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Lightbulb className="h-4 w-4" />
        </div>
        <div className="space-y-0.5 min-w-0">
          <h5 className="text-[11px] sm:text-xs font-black text-amber-900 uppercase tracking-wide">
            Mẹo lập Lộ trình học tập (Tab Lộ trình)
          </h5>
          <p className="text-[12px] sm:text-[13px] font-medium leading-relaxed text-amber-800/90">
            Sau khi có điểm, hãy chuyển sang tab Lộ trình và điền GPA mục tiêu để hệ thống tự tính điểm tối thiểu cần đạt ở các kỳ còn lại.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
