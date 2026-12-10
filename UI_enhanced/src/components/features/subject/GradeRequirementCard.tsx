"use client";

import React, { useMemo } from "react";

interface GradeRequirementCardProps {
  grade: string;
  gpa: number;
  requiredFinal: number;
}

export function GradeRequirementCard({ grade, gpa, requiredFinal }: GradeRequirementCardProps) {
  const isImpossible = requiredFinal > 10;
  const isAlreadyAchieved = requiredFinal <= 0;
  const percentage = Math.min(100, Math.max(0, (requiredFinal / 10) * 100));

  const styles = useMemo(() => {
    if (isAlreadyAchieved) {
      return {
        barColor: "bg-emerald-400 dark:bg-emerald-500",
        cardClass: "bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/25",
        gradeRingClass: "border-emerald-300 text-emerald-700 bg-emerald-50 dark:border-emerald-500/40 dark:text-emerald-300 dark:bg-emerald-500/15",
        scoreFontClass: "text-emerald-600 dark:text-emerald-400",
        labelClass: "text-emerald-700 dark:text-emerald-300",
        scoreDisplay: "Đã đạt",
        labelDisplay: "Đã đảm bảo"
      };
    }
    
    if (isImpossible) {
      return {
        barColor: "bg-slate-300 dark:bg-slate-600",
        cardClass: "bg-slate-100/50 border-slate-200 dark:bg-slate-800/40 dark:border-slate-800 opacity-60 grayscale-[0.3]",
        gradeRingClass: "border-slate-300 text-slate-400 bg-slate-100 dark:border-slate-700 dark:text-slate-500 dark:bg-slate-800",
        scoreFontClass: "text-slate-400 dark:text-slate-500",
        labelClass: "text-slate-500 dark:text-slate-400",
        scoreDisplay: "—",
        labelDisplay: "Không khả thi"
      };
    }

    // Normal states based on difficulty (percentage)
    let barColor = "bg-orange-500";
    if (percentage <= 40) barColor = "bg-emerald-400 dark:bg-emerald-500";
    else if (percentage <= 65) barColor = "bg-blue-500";
    else if (percentage <= 85) barColor = "bg-amber-400 dark:bg-amber-500";

    return {
      barColor,
      cardClass: "bg-slate-50 border-slate-200 dark:bg-slate-900/60 dark:border-slate-800",
      gradeRingClass: "border-slate-300 text-slate-700 bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:bg-slate-800",
      scoreFontClass: "text-slate-900 dark:text-slate-100",
      labelClass: "text-slate-600 dark:text-slate-400",
      scoreDisplay: requiredFinal.toFixed(2),
      labelDisplay: "Cần đạt / 10"
    };
  }, [isAlreadyAchieved, isImpossible, percentage, requiredFinal]);

  return (
    <div className={`p-2 rounded-2xl border flex flex-col justify-center gap-1.5 hover:scale-[1.01] hover:shadow-md dark:hover:shadow-none transition-all duration-300 ${styles.cardClass}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className={`flex items-center justify-center h-8 w-8 shrink-0 rounded-full font-semibold text-[11px] bg-white dark:bg-slate-800 shadow-sm dark:shadow-none border-2 ${styles.gradeRingClass}`}>
            {grade}
          </span>
          <div className="flex flex-col justify-center">
            <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 leading-none">GPA {gpa.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-0.5">
          <span className={`font-semibold text-base leading-none ${styles.scoreFontClass}`}>
            {styles.scoreDisplay}
          </span>
          <span className={`text-[10px] font-medium uppercase tracking-widest ${styles.labelClass}`}>
            {styles.labelDisplay}
          </span>
        </div>
      </div>

      <div className="w-full h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${styles.barColor}`}
          style={{ width: isAlreadyAchieved || isImpossible ? "100%" : `${percentage}%` }}
        />
      </div>
    </div>
  );
}
