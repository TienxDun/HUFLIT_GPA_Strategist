"use client";

import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { GPAResult, Semester } from "@/lib/gpa-engine";
import { AnimatedNumber } from "@/components/ui/animated-number";

interface ManualStatsProps {
  result: GPAResult;
  semesters?: Semester[];
  onSwitchToRoadmap?: (data: any) => void;
  className?: string;
  children?: React.ReactNode;
}

const ManualStats = memo(({ result, className, children }: ManualStatsProps) => {
  const isEmpty = result.totalCredits === 0 && result.gpa === 0;

  return (
    <Card className={`ring-0 border border-slate-300 dark:border-slate-800 bg-white dark:bg-card shadow-xl shadow-blue-500/5 dark:shadow-none py-0 flex flex-col ${className || ""}`}>
      <CardContent className="p-3 space-y-3 flex-1 flex flex-col justify-between">
        {/* GPA Display */}
        <div className="text-center py-1 relative">
          <div className="absolute inset-0 bg-blue-500/5 dark:bg-blue-500/10 blur-2xl rounded-full -z-10"></div>
          <div className="text-[11px] font-bold text-blue-600/80 dark:text-blue-400/90 uppercase tracking-[0.2em] mb-1">GPA TÍCH LŨY MỚI</div>
          <div className={`text-2xl sm:text-3xl font-black leading-none tracking-tighter drop-shadow-sm ${
            isEmpty ? "text-slate-400 dark:text-slate-500" :
            result.gpa >= 3.6 ? "text-emerald-500 dark:text-emerald-400" :
            result.gpa >= 3.2 ? "text-blue-600 dark:text-blue-400" :
            result.gpa >= 2.5 ? "text-amber-500 dark:text-amber-400" : "text-rose-500 dark:text-rose-400"
          }`}>
            <AnimatedNumber value={result.gpa} precision={2} />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 pt-2.5 pb-0.5 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-col items-center justify-center space-y-0.5 py-1 border-r border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Tín chỉ</div>
            <div className={`text-xl font-bold ${isEmpty ? "text-slate-400 dark:text-slate-500" : "text-slate-800 dark:text-slate-100"}`}>
              <AnimatedNumber value={result.totalCredits} precision={0} />
            </div>
          </div>
          <div className="flex flex-col items-center justify-center space-y-0.5 py-1">
            <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Xếp loại</div>
            <div className={`text-lg font-bold whitespace-nowrap ${
              isEmpty ? "text-slate-400 dark:text-slate-500" :
              result.rank === "Xuất sắc" ? "text-emerald-500 dark:text-emerald-400" :
              result.rank === "Giỏi" ? "text-blue-600 dark:text-blue-400" :
              result.rank === "Khá" ? "text-amber-500 dark:text-amber-400" : "text-slate-700 dark:text-slate-300"
            }`}>
              {isEmpty ? "Chưa có" : result.rank}
            </div>
          </div>
        </div>

        {children && (
          <div className="border-t border-slate-200 dark:border-slate-800 pt-0.5">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
});

ManualStats.displayName = "ManualStats";

export default ManualStats;
