"use client";

import { memo, useState, useEffect, useMemo, useRef } from "react";
import {
  GraduationCap,
  ChevronDown,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  calculateGraduationAnalysis,
  GRADUATION_TARGETS,
  DEFAULT_HUFLIT_CREDITS,
  getRecommendedGraduationTarget,
  type GraduationAnalysis,
} from "@/lib/gpa/graduation-calculator";
import { GPAResult, Semester, findGradeInfo } from "@/lib/gpa-engine";
import { type InitialRoadmapData } from "@/hooks/useRoadmapState";
import { AnimatedNumber } from "@/components/ui/animated-number";

interface GraduationGoalCardProps {
  result: GPAResult;
  semesters: Semester[];
  onSwitchToRoadmap?: (data: InitialRoadmapData) => void;
  className?: string;
}

const STORAGE_TARGET_GPA_KEY = "huflit-manual-grad-target-gpa";
const STORAGE_TOTAL_CREDITS_KEY = "huflit-manual-grad-total-credits";

const CREDIT_PRESETS = [
  { value: 130, label: "130", group: "Ngôn ngữ" },
  { value: 135, label: "135", group: "Kinh tế" },
  { value: 140, label: "140", group: "Kỹ thuật" },
] as const;

const GraduationGoalCard = memo(({
  result,
  semesters,
  onSwitchToRoadmap,
  className,
}: GraduationGoalCardProps) => {
  const [totalGradCredits, setTotalGradCredits] = useState<number>(DEFAULT_HUFLIT_CREDITS);
  const [targetGPA, setTargetGPA] = useState<number>(3.2);
  const [isExpanded, setIsExpanded] = useState<boolean>(
    () => result.totalCredits > 0 || semesters.length > 0
  );
  const [hasUserChosenTarget, setHasUserChosenTarget] = useState<boolean>(false);
  const [hasUserChosenCredits, setHasUserChosenCredits] = useState<boolean>(false);
  const [isCustomOpen, setIsCustomOpen] = useState<boolean>(false);
  const [customCreditsInput, setCustomCreditsInput] = useState<string>(
    DEFAULT_HUFLIT_CREDITS.toString()
  );

  const prevCreditsRef = useRef(result.totalCredits);

  // Tự động mở khi import bảng điểm hoặc nhập học kỳ/tín chỉ mới
  useEffect(() => {
    if (prevCreditsRef.current === 0 && (result.totalCredits > 0 || semesters.length > 0)) {
      setIsExpanded(true);
    }
    prevCreditsRef.current = result.totalCredits;
  }, [result.totalCredits, semesters.length]);

  // Load saved preferences
  useEffect(() => {
    try {
      const savedTarget = localStorage.getItem(STORAGE_TARGET_GPA_KEY);
      const savedCredits = localStorage.getItem(STORAGE_TOTAL_CREDITS_KEY);
      if (savedTarget) {
        setTargetGPA(parseFloat(savedTarget));
        setHasUserChosenTarget(true);
      }
      if (savedCredits) {
        const parsed = parseInt(savedCredits, 10);
        if (!isNaN(parsed) && parsed > 0) {
          setTotalGradCredits(parsed);
          setCustomCreditsInput(parsed.toString());
          setHasUserChosenCredits(true);
        }
      }
    } catch { }
  }, []);

  // Auto-adjust default graduation credit standard to 140 TC for students with >=140 credits if not manually customized
  useEffect(() => {
    if (
      !hasUserChosenCredits &&
      result.totalCredits >= 140 &&
      totalGradCredits === DEFAULT_HUFLIT_CREDITS
    ) {
      setTotalGradCredits(140);
      setCustomCreditsInput("140");
    }
  }, [result.totalCredits, hasUserChosenCredits, totalGradCredits]);

  // Auto-suggest next optimal target if user hasn't explicitly set one
  useEffect(() => {
    if (!hasUserChosenTarget && result.totalCredits > 0) {
      const recommended = getRecommendedGraduationTarget(result.gpa);
      setTargetGPA(recommended);
    }
  }, [result.gpa, result.totalCredits, hasUserChosenTarget]);

  const handleSelectTarget = (val: number) => {
    setTargetGPA(val);
    setHasUserChosenTarget(true);
    try {
      localStorage.setItem(STORAGE_TARGET_GPA_KEY, val.toString());
    } catch { }
  };

  const handleSelectCredits = (creds: number, keepCustomOpen = false) => {
    setTotalGradCredits(creds);
    setCustomCreditsInput(creds.toString());
    setHasUserChosenCredits(true);
    if (!keepCustomOpen) {
      setIsCustomOpen(false);
    }
    try {
      localStorage.setItem(STORAGE_TOTAL_CREDITS_KEY, creds.toString());
    } catch { }
  };

  const handleStepCustomCredits = (delta: number) => {
    const parsed = parseInt(customCreditsInput, 10);
    const base = !isNaN(parsed) && parsed > 0 ? parsed : totalGradCredits;
    const next = Math.min(250, Math.max(50, base + delta));
    setCustomCreditsInput(next.toString());
  };

  const handleSaveCustomCredits = () => {
    const parsed = parseInt(customCreditsInput, 10);
    if (!isNaN(parsed) && parsed > 0) {
      handleSelectCredits(Math.min(250, Math.max(50, parsed)));
    } else {
      setCustomCreditsInput(totalGradCredits.toString());
      setIsCustomOpen(false);
    }
  };

  const analysis: GraduationAnalysis = useMemo(() => {
    return calculateGraduationAnalysis(
      result.gpa,
      result.totalCredits,
      targetGPA,
      totalGradCredits,
      semesters
    );
  }, [result.gpa, result.totalCredits, targetGPA, totalGradCredits, semesters]);

  const handleGoToRoadmap = () => {
    const manualRetakes: {
      id: string;
      oldGrade: number;
      credits: number;
      name?: string;
      targetGrade?: number;
    }[] = [];

    if (semesters && semesters.length > 0) {
      semesters.forEach((sem) => {
        sem.courses?.forEach((c) => {
          const isPending = !c.grade || c.grade.trim() === "" || c.grade === "-";
          if (isPending && c.isRetake) {
            const gInfo = findGradeInfo(c.oldGrade || "D");
            manualRetakes.push({
              id: Math.random().toString(),
              oldGrade: gInfo?.gpa ?? 1.0,
              credits: c.credits || 0,
              name: c.name,
            });
          }
        });
      });
    }

    onSwitchToRoadmap?.({
      gpa: result.gpa,
      credits: result.totalCredits,
      totalPoints: result.totalPoints,
      targetGPA: targetGPA,
      remainingCredits: analysis.remainingCredits,
      pendingRetakes: manualRetakes,
    });
  };

  const isPresetCredits = CREDIT_PRESETS.some((p) => p.value === totalGradCredits);
  const isCustomActive = !isPresetCredits || isCustomOpen;
  const isCompletedCredits = analysis.completedCredits >= analysis.totalCredits;

  const statusTone =
    analysis.status === "NEEDS_RETAKES"
      ? {
          box: "bg-amber-50/75 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/25",
          value: "text-amber-600 dark:text-amber-400",
          chip: "bg-amber-100/80 text-amber-800 border-amber-200/80 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30",
          sub: "text-amber-800/90 dark:text-amber-200/85",
          divider: "border-amber-200/70 dark:border-amber-500/20",
        }
      : analysis.status === "ALREADY_ACHIEVED" || analysis.status === "EASY_MAINTAIN"
      ? {
          box: "bg-emerald-50/75 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/25",
          value: "text-emerald-600 dark:text-emerald-400",
          chip: "bg-emerald-100/80 text-emerald-800 border-emerald-200/80 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30",
          sub: "text-emerald-800/90 dark:text-emerald-200/85",
          divider: "border-emerald-200/70 dark:border-emerald-500/20",
        }
      : {
          box: "bg-blue-50/60 border-blue-100 dark:bg-blue-500/10 dark:border-blue-500/25",
          value: "text-blue-600 dark:text-blue-400",
          chip: "bg-blue-100/80 text-blue-800 border-blue-200/80 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/30",
          sub: "text-slate-600 dark:text-slate-300",
          divider: "border-blue-200/70 dark:border-blue-500/20",
        };

  return (
    <Card
      className={`ring-0 border border-slate-300 dark:border-slate-800 bg-white dark:bg-card shadow-xl shadow-blue-500/5 dark:shadow-none gap-0 py-0 relative ${
        className || ""
      }`}
    >
      {/* Header */}
      <CardHeader
        className="py-3 !pb-3 px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-row items-center justify-between space-y-0 select-none cursor-pointer rounded-t-xl hover:bg-slate-100/60 dark:hover:bg-slate-800/70 transition-colors"
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="bg-blue-50/50 dark:bg-blue-500/15 backdrop-blur-sm p-1.5 rounded-lg border border-blue-100/50 dark:border-blue-500/25 shadow-sm dark:shadow-none text-blue-600 dark:text-blue-400 shrink-0">
            <GraduationCap className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm text-slate-800 dark:text-slate-100 font-bold tracking-tight cursor-pointer">
            Mục tiêu Tốt nghiệp
          </CardTitle>
        </div>

        <button
          type="button"
          className={`p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 active:scale-90 transition-all duration-200 cursor-pointer ${
            isExpanded ? "rotate-180" : ""
          }`}
          aria-label="Thu gọn hoặc mở rộng"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </CardHeader>

      {isExpanded && (
        <CardContent className="p-4 space-y-4">
          {/* Bước 1: Khung tín chỉ & Tiến độ tích lũy */}
          <section className="space-y-2.5" aria-label="Bước 1: Khung tín chỉ và tiến độ">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-black text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                  1
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  Khung tín chỉ tốt nghiệp
                </span>
              </div>
              <span
                className={`text-[11px] font-extrabold whitespace-nowrap ${
                  isCompletedCredits
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-blue-600 dark:text-blue-400"
                }`}
              >
                {isCompletedCredits ? "Đã đủ 100%" : `${analysis.progressPercent}%`}
              </span>
            </div>

            {/* Bộ chọn 4 nút ngang: 130 / 135 / 140 / Tự nhập */}
            <div className="grid grid-cols-4 gap-1.5">
              {CREDIT_PRESETS.map((preset) => {
                const isSelected = totalGradCredits === preset.value && !isCustomOpen;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => handleSelectCredits(preset.value)}
                    className={`py-1.5 px-1 rounded-xl border text-center active:scale-95 transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-slate-50/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-blue-50/40 dark:hover:bg-blue-500/10"
                    }`}
                  >
                    <span className="text-xs font-extrabold leading-tight">
                      {preset.label}
                    </span>
                    <span
                      className={`text-[9.5px] font-semibold leading-tight ${
                        isSelected
                          ? "text-blue-100"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {preset.group}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsCustomOpen((prev) => !prev)}
                className={`py-1.5 px-1 rounded-xl border text-center active:scale-95 transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isCustomActive
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-slate-50/70 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-blue-50/40 dark:hover:bg-blue-500/10"
                }`}
                title="Nhập tổng số tín chỉ riêng cho ngành học của bạn"
              >
                <span className="text-xs font-extrabold leading-tight">
                  {!isPresetCredits ? `${totalGradCredits}` : "Tự nhập"}
                </span>
                <span
                  className={`text-[9.5px] font-semibold leading-tight ${
                    isCustomActive
                      ? "text-blue-100"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {!isPresetCredits ? "Tùy chỉnh" : "Số TC"}
                </span>
              </button>
            </div>

            {/* Ô nhập số tín chỉ tùy chỉnh (inline, không lồng khung) */}
            {isCustomOpen && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 px-3 py-2 animate-in fade-in slide-in-from-top-1 duration-150">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                  Tổng TC toàn khóa:
                </span>
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex items-center h-7 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 overflow-hidden focus-within:border-blue-500">
                    <button
                      type="button"
                      onClick={() => handleStepCustomCredits(-1)}
                      aria-label="Giảm số tín chỉ"
                      className="h-full px-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-all cursor-pointer flex items-center justify-center border-r border-slate-200 dark:border-slate-700"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <input
                      type="number"
                      value={customCreditsInput}
                      onChange={(e) => setCustomCreditsInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSaveCustomCredits()}
                      placeholder="140"
                      className="w-12 h-full text-center font-black text-xs text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleStepCustomCredits(1)}
                      aria-label="Tăng số tín chỉ"
                      className="h-full px-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-all cursor-pointer flex items-center justify-center border-l border-slate-200 dark:border-slate-700"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveCustomCredits}
                    className="h-7 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] shadow-2xs active:scale-95 transition-all cursor-pointer"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            )}

            {/* Thanh tiến độ & Tóm tắt đã đạt / còn lại */}
            <div className="space-y-1.5 pt-0.5">
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isCompletedCredits
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                      : "bg-gradient-to-r from-blue-600 to-indigo-500"
                  }`}
                  style={{ width: `${Math.min(100, analysis.progressPercent)}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  Đã đạt{" "}
                  <strong className="text-slate-800 dark:text-slate-100 font-extrabold">
                    <AnimatedNumber value={analysis.completedCredits} precision={0} />
                  </strong>
                  <span>/ {analysis.totalCredits} TC</span>
                  {analysis.completedCredits > analysis.totalCredits && (
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-1.5 py-0.2 rounded border border-emerald-200/80 dark:border-emerald-500/25">
                      +{analysis.completedCredits - analysis.totalCredits}
                    </span>
                  )}
                </span>

                <span className="text-slate-500 dark:text-slate-400">
                  {analysis.remainingCredits === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      Đã đủ tín chỉ
                    </span>
                  ) : (
                    <>
                      Còn lại{" "}
                      <strong className="text-slate-800 dark:text-slate-100 font-extrabold">
                        <AnimatedNumber value={analysis.remainingCredits} precision={0} /> TC
                      </strong>
                    </>
                  )}
                </span>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100 dark:border-slate-800/80" />

          {/* Bước 2: Mục tiêu xếp loại */}
          <section className="space-y-2" aria-label="Bước 2: Chọn mục tiêu xếp loại">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-black text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                  2
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  Mục tiêu xếp loại
                </span>
              </div>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                GPA ≥ {targetGPA.toFixed(2)}
              </span>
            </div>

            <div className="bg-slate-100/90 dark:bg-slate-800/80 p-1 rounded-xl grid grid-cols-4 gap-1">
              {Object.values(GRADUATION_TARGETS).map((t) => {
                const isSelected = Math.abs(targetGPA - t.minGPA) < 0.01;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => handleSelectTarget(t.minGPA)}
                    className={`py-1.5 px-1 rounded-lg text-[11px] font-bold active:scale-95 transition-all duration-150 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      isSelected
                        ? "bg-blue-600 text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="whitespace-nowrap leading-tight">{t.label}</span>
                    <span
                      className={`text-[9px] font-semibold leading-none ${
                        isSelected
                          ? "text-blue-100"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      ≥{t.minGPA.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="border-t border-slate-100 dark:border-slate-800/80" />

          {/* Bước 3: Kết quả cần đạt & Hành động tiếp theo */}
          <section className="space-y-3" aria-label="Bước 3: Kết quả cần đạt">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-black text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                3
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {analysis.remainingCredits > 0
                  ? `Cần đạt cho ${analysis.remainingCredits} TC còn lại`
                  : "Đánh giá mục tiêu tốt nghiệp"}
              </span>
            </div>

            <div className={`p-3.5 rounded-2xl border space-y-2.5 ${statusTone.box}`}>
              {/* Row 1: Header */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  GPA cần đạt
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap ${statusTone.chip}`}
                >
                  {analysis.gradeBadgeText}
                </span>
              </div>

              {/* Row 2: Hero KPI + Baseline-aligned Metadata */}
              <div className="flex items-baseline justify-between gap-2">
                <div
                  className={`text-[26px] font-black leading-none tracking-tight tabular-nums flex items-baseline gap-1 ${statusTone.value}`}
                >
                  {analysis.status === "NEEDS_RETAKES" ? (
                    "> 4.00"
                  ) : analysis.status === "ALREADY_ACHIEVED" ? (
                    "Đạt chuẩn"
                  ) : analysis.status === "EASY_MAINTAIN" ? (
                    <>
                      <span>≥ 1.00</span>
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        / 4.0
                      </span>
                    </>
                  ) : (
                    <>
                      <AnimatedNumber value={analysis.requiredFutureGPA} precision={2} />
                      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                        / 4.0
                      </span>
                    </>
                  )}
                </div>

                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                  {analysis.remainingCredits === 0 ? (
                    "Đã đủ tín chỉ"
                  ) : (
                    <>
                      ~<AnimatedNumber value={analysis.approxCoursesRemaining} precision={0} /> môn còn lại
                    </>
                  )}
                </span>
              </div>

              {/* Row 3: Explanation & Optional Retake Action */}
              <div className={`pt-2.5 border-t space-y-2 ${statusTone.divider}`}>
                <p
                  title={analysis.gradeSuggestionText}
                  className={`text-[11px] font-medium leading-snug truncate ${statusTone.sub}`}
                >
                  {analysis.gradeSuggestionText}
                </p>

                {analysis.status === "NEEDS_RETAKES" && (
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                    <span>Nên cải thiện ~{analysis.approxRetakeCourses} môn D/C</span>
                    <button
                      type="button"
                      onClick={handleGoToRoadmap}
                      className="font-bold underline hover:text-amber-900 dark:hover:text-amber-200 active:scale-95 transition-all cursor-pointer shrink-0"
                    >
                      Xem gợi ý →
                    </button>
                  </div>
                )}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleGoToRoadmap}
              className="w-full h-10 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/15 dark:shadow-none transition-all active:scale-[0.98] gap-1.5 cursor-pointer"
            >
              <span>Mở Lộ trình chi tiết</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </section>
        </CardContent>
      )}
    </Card>
  );
});

GraduationGoalCard.displayName = "GraduationGoalCard";

export default GraduationGoalCard;
