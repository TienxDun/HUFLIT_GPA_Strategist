"use client";

import { memo, useState, useEffect, useMemo, useRef } from "react";
import { 
  GraduationCap, 
  ChevronDown, 
  ArrowRight,
  Minus,
  Plus
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  calculateGraduationAnalysis, 
  GRADUATION_TARGETS, 
  DEFAULT_HUFLIT_CREDITS,
  getRecommendedGraduationTarget,
  type GraduationAnalysis 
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

const GraduationGoalCard = memo(({
  result,
  semesters,
  onSwitchToRoadmap,
  className
}: GraduationGoalCardProps) => {
  const [totalGradCredits, setTotalGradCredits] = useState<number>(DEFAULT_HUFLIT_CREDITS);
  const [targetGPA, setTargetGPA] = useState<number>(3.2);
  const [isExpanded, setIsExpanded] = useState<boolean>(() => result.totalCredits > 0 || semesters.length > 0);
  const [hasUserChosenTarget, setHasUserChosenTarget] = useState<boolean>(false);
  const [hasUserChosenCredits, setHasUserChosenCredits] = useState<boolean>(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [customCreditsInput, setCustomCreditsInput] = useState<string>(DEFAULT_HUFLIT_CREDITS.toString());
  
  const dropdownRef = useRef<HTMLDivElement>(null);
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

  // Auto-adjust default graduation credit standard to 140 TC for students with >=140 credits (e.g. IT/Engineering) if not manually customized
  useEffect(() => {
    if (!hasUserChosenCredits && result.totalCredits >= 140 && totalGradCredits === DEFAULT_HUFLIT_CREDITS) {
      setTotalGradCredits(140);
      setCustomCreditsInput("140");
    }
  }, [result.totalCredits, hasUserChosenCredits, totalGradCredits]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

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

  const handleSelectCredits = (creds: number) => {
    setTotalGradCredits(creds);
    setCustomCreditsInput(creds.toString());
    setHasUserChosenCredits(true);
    setIsDropdownOpen(false);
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
      setIsDropdownOpen(false);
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
    const manualRetakes: { id: string; oldGrade: number; credits: number; name?: string; targetGrade?: number }[] = [];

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
      pendingRetakes: manualRetakes
    });
  };

  const presetLabel =
    totalGradCredits === 130
      ? "Ngôn ngữ • 130"
      : totalGradCredits === 135
      ? "Kinh tế • 135"
      : totalGradCredits === 140
      ? "Kỹ thuật • 140"
      : `Tự nhập • ${totalGradCredits} TC`;

  return (
    <Card className={`ring-0 border border-slate-300 bg-white shadow-xl shadow-blue-500/5 gap-0 py-0 relative ${className || ""}`}>
      {/* Header: Clean & Consistent with other cards */}
      <CardHeader 
        className="py-3 !pb-3 px-4 border-b border-slate-200 bg-slate-50/50 flex flex-row items-center justify-between space-y-0 select-none cursor-pointer rounded-t-xl hover:bg-slate-100/60 transition-colors"
        onClick={() => setIsExpanded(prev => !prev)}
      >
        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="bg-blue-50/50 backdrop-blur-sm p-1.5 rounded-lg border border-blue-100/50 shadow-sm text-blue-600 shrink-0">
            <GraduationCap className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm text-slate-800 font-bold tracking-tight cursor-pointer">
            Mục tiêu Tốt nghiệp
          </CardTitle>
        </div>

        <button 
          type="button"
          className={`p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 active:scale-90 transition-all duration-200 cursor-pointer ${isExpanded ? "rotate-180" : ""}`}
          aria-label="Thu gọn hoặc mở rộng"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </CardHeader>

      {isExpanded && (
        <CardContent className="p-4 space-y-4">
          {/* Zone 1: Tiến độ tín chỉ & Khung CTĐT (phẳng, không lồng khung) */}
          <div className="space-y-2.5" ref={dropdownRef}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5 min-w-0 whitespace-nowrap">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Tiến độ
                </span>
                <span className="text-sm font-black text-slate-900 tracking-tight">
                  <AnimatedNumber value={analysis.completedCredits} precision={0} />
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  / {analysis.totalCredits} TC
                </span>
                {analysis.completedCredits > analysis.totalCredits && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/80">
                    +{analysis.completedCredits - analysis.totalCredits}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDropdownOpen((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] border active:scale-95 transition-all duration-150 cursor-pointer shrink-0 ${
                  isDropdownOpen
                    ? "bg-blue-50 text-blue-700 border-blue-300"
                    : "bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200 hover:border-blue-300"
                }`}
                title="Nhấn để đổi khung ngành hoặc số tín chỉ tốt nghiệp"
              >
                <span>{presetLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isDropdownOpen ? "rotate-180 text-blue-600" : ""
                  }`}
                />
              </button>
            </div>

            {/* Progress bar + % */}
            <div className="flex items-center gap-2.5">
              <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    analysis.completedCredits >= analysis.totalCredits
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                      : "bg-gradient-to-r from-blue-600 to-indigo-500"
                  }`}
                  style={{ width: `${Math.min(100, analysis.progressPercent)}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-extrabold whitespace-nowrap ${
                  analysis.completedCredits >= analysis.totalCredits
                    ? "text-emerald-600"
                    : "text-slate-500"
                }`}
              >
                {analysis.completedCredits >= analysis.totalCredits
                  ? "Đã đủ"
                  : `${analysis.progressPercent}%`}
              </span>
            </div>

            {/* Compact Collapsible CTĐT Picker */}
            {isDropdownOpen && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-2.5 space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Chọn khung CTĐT
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(false)}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-700 active:scale-95 transition-all duration-150 cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>

                {/* 3-column preset grid */}
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { value: 130, tc: "130 TC", group: "Ngôn ngữ" },
                    { value: 135, tc: "135 TC", group: "Kinh tế" },
                    { value: 140, tc: "140 TC", group: "Kỹ thuật" },
                  ].map((p) => {
                    const isSelected = totalGradCredits === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => handleSelectCredits(p.value)}
                        className={`py-2 px-1.5 rounded-lg border text-center active:scale-95 transition-all duration-150 cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                            : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <span className="text-xs font-extrabold leading-tight">{p.tc}</span>
                        <span
                          className={`text-[10px] font-semibold leading-tight ${
                            isSelected ? "text-blue-100" : "text-slate-500"
                          }`}
                        >
                          {p.group}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact custom input row */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                  <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
                    Tự nhập:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex items-center h-7 rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:border-blue-500">
                      <button
                        type="button"
                        onClick={() => handleStepCustomCredits(-1)}
                        aria-label="Giảm số tín chỉ"
                        className="h-full px-2 text-slate-600 hover:bg-slate-100 active:bg-slate-200 active:scale-90 transition-all duration-150 cursor-pointer flex items-center justify-center border-r border-slate-200"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <input
                        type="number"
                        value={customCreditsInput}
                        onChange={(e) => setCustomCreditsInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSaveCustomCredits()}
                        placeholder="140"
                        className="w-12 h-full text-center font-black text-xs text-slate-900 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleStepCustomCredits(1)}
                        aria-label="Tăng số tín chỉ"
                        className="h-full px-2 text-slate-600 hover:bg-slate-100 active:bg-slate-200 active:scale-90 transition-all duration-150 cursor-pointer flex items-center justify-center border-l border-slate-200"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveCustomCredits}
                      className="h-7 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-2xs active:scale-95 transition-all cursor-pointer"
                    >
                      Lưu
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Zone 2: Mục tiêu xếp loại (Segmented Control) */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Mục tiêu xếp loại
            </div>
            <div className="bg-slate-100/90 p-1 rounded-xl grid grid-cols-4 gap-1">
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
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span className="whitespace-nowrap leading-tight">{t.label}</span>
                    <span
                      className={`text-[9px] font-semibold leading-none ${
                        isSelected ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      ≥{t.minGPA.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone 3: Kết quả phân tích & CTA */}
          <div className="space-y-3">
            <div
              className={`p-3.5 rounded-2xl border ${
                analysis.status === "NEEDS_RETAKES"
                  ? "bg-amber-50/70 border-amber-200"
                  : analysis.status === "ALREADY_ACHIEVED"
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-blue-50/50 border-blue-100"
              }`}
            >
              <div className="grid grid-cols-2 gap-3.5 text-xs">
                {/* Col 1: GPA cần đạt */}
                <div className="space-y-1 border-r border-slate-200/80 pr-2.5">
                  <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                    GPA CẦN ĐẠT
                  </div>

                  <div
                    className={`text-xl font-black leading-none py-0.5 flex items-baseline gap-0.5 ${
                      analysis.status === "NEEDS_RETAKES"
                        ? "text-amber-600"
                        : analysis.status === "ALREADY_ACHIEVED"
                        ? "text-emerald-600"
                        : "text-blue-600"
                    }`}
                  >
                    {analysis.status === "NEEDS_RETAKES" ? (
                      "> 4.00"
                    ) : analysis.status === "ALREADY_ACHIEVED" ? (
                      "Đạt chuẩn"
                    ) : (
                      <>
                        <AnimatedNumber value={analysis.requiredFutureGPA} precision={2} />
                        <span className="text-[11px] font-semibold text-slate-400">/4.0</span>
                      </>
                    )}
                  </div>

                  <div
                    className="text-[11px] font-bold text-slate-600 truncate"
                    title={analysis.gradeSuggestionText}
                  >
                    {analysis.gradeBadgeText}
                  </div>
                </div>

                {/* Col 2: Còn lại */}
                <div className="space-y-1 pl-1.5">
                  <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                    CÒN LẠI
                  </div>
                  <div className="text-xl font-black text-slate-800 leading-none py-0.5 flex items-baseline gap-1">
                    <AnimatedNumber value={analysis.remainingCredits} precision={0} />
                    <span className="text-[11px] font-semibold text-slate-400">TC</span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-600">
                    {analysis.remainingCredits === 0 ? (
                      <span className="text-emerald-600 font-bold">Đã đủ tín chỉ</span>
                    ) : (
                      <>
                        ~<AnimatedNumber value={analysis.approxCoursesRemaining} precision={0} /> môn
                      </>
                    )}
                  </div>
                </div>
              </div>

              {analysis.status === "NEEDS_RETAKES" && (
                <div className="mt-2.5 pt-2 border-t border-amber-200/80 flex items-center justify-between text-[11px] font-medium text-amber-800">
                  <span>⚠️ Cần cải thiện ~{analysis.approxRetakeCourses} môn D/C</span>
                  <button
                    type="button"
                    onClick={handleGoToRoadmap}
                    className="font-bold underline hover:text-amber-900 active:scale-95 transition-all duration-150 ml-1 cursor-pointer"
                  >
                    Xem chi tiết
                  </button>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              onClick={handleGoToRoadmap}
              className="w-full h-10 rounded-xl font-bold text-xs text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-all active:scale-95 gap-1.5 shadow-xs cursor-pointer"
            >
              <span>Mở Lộ trình chi tiết</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
});

GraduationGoalCard.displayName = "GraduationGoalCard";

export default GraduationGoalCard;
