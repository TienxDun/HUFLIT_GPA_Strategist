"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, HelpCircle } from "lucide-react";
import { useSubjectCalculator } from "@/hooks/useSubjectCalculator";
import { SubjectConfigCard } from "./subject/SubjectConfigCard";
import { GradeRequirementCard } from "./subject/GradeRequirementCard";

/**
 * SubjectTab Component
 * 
 * Manages the "Tính môn lẻ" (Individual Subject Calculation) view.
 * Uses useSubjectCalculator for business logic and focused sub-components for UI.
 */
function SubjectTabInner() {
  const {
    ratio,
    setRatio,
    processScore,
    handleScoreChange,
    accumulatedScore,
    minFinalToPass,
    calculateRequiredFinal,
    validScales,
    finalRatio
  } = useSubjectCalculator();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full">
      {/* Left Column: Configuration and General Info */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="lg:col-span-4 z-20 w-full flex flex-col gap-4 lg:h-full"
      >
        <SubjectConfigCard
          ratio={ratio}
          setRatio={setRatio}
          processScore={processScore}
          handleScoreChange={handleScoreChange}
          accumulatedScore={accumulatedScore}
          minFinalToPass={minFinalToPass}
        />

        {/* Hướng dẫn sử dụng Tab */}
        <Card className="hidden lg:flex flex-col flex-1 border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-card shadow-lg shadow-blue-500/5 dark:shadow-none rounded-3xl overflow-hidden py-0 gap-0">
          <CardHeader className="flex items-center py-2.5 px-4 [.border-b]:pb-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <CardTitle className="text-sm text-slate-800 dark:text-slate-100 font-bold tracking-tight">
                Mẹo sử dụng
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
            <ul className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300 space-y-2 list-none p-0 m-0">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
                <span>Chọn tỷ lệ phần trăm tương ứng với môn học.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
                <span>Nhập điểm quá trình để xem số điểm cần qua môn tối thiểu.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 dark:text-blue-400 mt-0.5">•</span>
                <span>Bảng mục tiêu giúp bạn biết điểm cuối kỳ cần thi để đạt được GPA mong muốn.</span>
              </li>
            </ul>

            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Công thức áp dụng
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  Qua môn ≥ 4.0
                </span>
              </div>
              <p className="text-[12px] text-slate-600 dark:text-slate-300 tabular-nums">
                Tổng ={" "}
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  QT × {Math.round(ratio * 100)}%
                </span>{" "}
                +{" "}
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  CK × {Math.round(finalRatio * 100)}%
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Right Column: Target grades calculation results */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="lg:col-span-8 w-full flex flex-col lg:h-full"
      >
        <Card className="w-full h-full flex flex-col border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-card shadow-xl shadow-blue-500/5 dark:shadow-none transition-all duration-300 hover:shadow-blue-500/10 rounded-3xl overflow-hidden gap-0 py-0">
          <CardHeader className="flex items-center py-3 px-4 [.border-b]:pb-3 min-h-[60px] border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <CardTitle className="text-sm text-slate-800 dark:text-slate-100 font-bold tracking-tight">
                  Mục tiêu Điểm thi
                </CardTitle>
                <CardDescription className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  Điểm thi cần đạt để đạt từng mức GPA mục tiêu.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 flex-1 flex flex-col">
            <div className="grid grid-cols-1 gap-2 flex-1">
              {validScales.map((scale) => (
                <GradeRequirementCard
                  key={scale.grade}
                  grade={scale.grade}
                  gpa={scale.gpa}
                  requiredFinal={calculateRequiredFinal(scale.min)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export const SubjectTab = memo(SubjectTabInner);
