"use client";

import { useState, useEffect, memo } from "react";
import { Compass, RefreshCcw, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { RetakeList } from "./RetakeList";
import type { RoadmapState, RoadmapActions, RoadmapComputed } from "@/hooks/useRoadmapState";
import { motion, AnimatePresence } from "framer-motion";

interface GoalSetupCardProps {
  state: RoadmapState;
  actions: RoadmapActions;
  computed: RoadmapComputed;
  expandedSteps: Record<number, boolean>;
  onToggleStep: (step: number) => void;
  onToggleAll: () => void;
  onShare?: () => void;
}

const GPA_MILESTONES = [2.0, 2.5, 3.2, 3.6];

export const GoalSetupCard = memo(({ state, actions, computed, expandedSteps, onToggleStep, onToggleAll, onShare }: GoalSetupCardProps) => {
  const { currentGPA, currentCredits, targetGPA, remainingCredits, retakes } = state;
  const isAnyExpanded = Object.values(expandedSteps).some(Boolean);


  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-card shadow-xl shadow-blue-500/5 dark:shadow-none rounded-3xl overflow-hidden border gap-0 py-0">
      <CardHeader className="py-2.5 px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="hidden xs:flex bg-blue-50/50 dark:bg-blue-500/15 backdrop-blur-sm p-1.5 rounded-lg border border-blue-100/50 dark:border-blue-500/25 shadow-sm dark:shadow-none shrink-0">
              <Compass className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <CardTitle className="text-[13px] sm:text-sm text-slate-800 dark:text-slate-100 font-bold tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
              Thiết lập mục tiêu
            </CardTitle>
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {onShare && (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onShare();
                }}
                className="sm:hidden h-7 text-[9px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800/80 border-blue-100/50 dark:border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-700 dark:hover:text-blue-300 transition-all rounded-xl px-2 gap-1.5 active:scale-95 shadow-sm dark:shadow-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-share2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                <span>Chia sẻ</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={onToggleAll}
              className="h-7 text-[9px] font-black uppercase tracking-[0.05em] text-slate-500 dark:text-slate-300 bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-300 hover:border-blue-200 dark:hover:border-blue-500/40 transition-all rounded-xl px-2 gap-1 active:scale-95 shadow-sm dark:shadow-none"
            >
              {isAnyExpanded ? (
                <>
                  <ChevronUp className="h-3 w-3" />
                  <span>Thu gọn</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" />
                  <span>Mở</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-2 pb-2 pt-3 space-y-1.5 relative">
        <StartingPointStep
          currentGPA={currentGPA}
          currentCredits={currentCredits}
          onGPAChange={actions.setCurrentGPA}
          onCreditsChange={actions.setCurrentCredits}
          onSync={actions.syncFromManual}
          isExpanded={expandedSteps[1]}
          onToggle={() => onToggleStep(1)}
        />

        <TargetGPAStep
          targetGPA={targetGPA}
          onSelect={actions.setTargetGPA}
          isExpanded={expandedSteps[2]}
          onToggle={() => onToggleStep(2)}
        />

        <EffortPlanStep
          currentCredits={currentCredits}
          remainingCredits={remainingCredits}
          onTotalChange={actions.setTotalGraduationCredits}
          onRemainingChange={actions.setRemainingCredits}
          isExpanded={expandedSteps[3]}
          onToggle={() => onToggleStep(3)}
        />

        <ImprovementStep
          retakes={retakes}
          onAddRetake={actions.addRetake}
          onRemoveRetake={actions.removeRetake}
          onUpdateRetake={actions.updateRetake}
          manualImprovableCourses={computed.manualImprovableCourses}
          onToggleFromManual={actions.toggleRetakeFromManual}
          isExpanded={expandedSteps[4]}
          onToggle={() => onToggleStep(4)}
        />
      </CardContent>
    </Card>
  );
});

GoalSetupCard.displayName = "GoalSetupCard";

interface StartingPointStepProps {
  currentGPA: number;
  currentCredits: number;
  onGPAChange(v: number): void;
  onCreditsChange(v: number): void;
  onSync(): void;
  isExpanded: boolean;
  onToggle(): void;
}

const StartingPointStep = memo(({ currentGPA, currentCredits, onGPAChange, onCreditsChange, onSync, isExpanded, onToggle }: StartingPointStepProps) => {
  const [gpaStr, setGpaStr] = useState(currentGPA === 0 ? "" : currentGPA.toString());
  const [creditsStr, setCreditsStr] = useState(currentCredits === 0 ? "" : currentCredits.toString());
  const [isGpaFocused, setIsGpaFocused] = useState(false);
  const [isCreditsFocused, setIsCreditsFocused] = useState(false);

  useEffect(() => {
    if (!isGpaFocused) {
      setGpaStr(currentGPA === 0 ? "" : currentGPA.toString());
    }
  }, [currentGPA, isGpaFocused]);

  useEffect(() => {
    if (!isCreditsFocused) {
      setCreditsStr(currentCredits === 0 ? "" : currentCredits.toString());
    }
  }, [currentCredits, isCreditsFocused]);

  const handleGpaChange = (raw: string) => {
    let sanitized = raw.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      sanitized = parts[0] + '.' + parts.slice(1).join('');
    }
    setGpaStr(sanitized);

    if (sanitized === "" || sanitized === ".") {
      return;
    }

    const val = parseFloat(sanitized);
    if (!isNaN(val) && val >= 0 && val <= 4.0) {
      onGPAChange(val);
    }
  };

  const handleGpaBlur = () => {
    setIsGpaFocused(false);
    if (gpaStr === "" || isNaN(parseFloat(gpaStr))) {
      setGpaStr(currentGPA === 0 ? "" : currentGPA.toString());
    } else {
      const val = parseFloat(gpaStr);
      const clamped = Math.min(4.0, Math.max(0, val));
      setGpaStr(clamped.toString());
      onGPAChange(clamped);
    }
  };

  const handleCreditsChange = (raw: string) => {
    const sanitized = raw.replace(/[^0-9]/g, '');
    setCreditsStr(sanitized);

    if (sanitized === "") {
      return;
    }

    const val = parseInt(sanitized, 10);
    if (!isNaN(val) && val >= 0 && val <= 300) {
      onCreditsChange(val);
    }
  };

  const handleCreditsBlur = () => {
    setIsCreditsFocused(false);
    if (creditsStr === "" || isNaN(parseInt(creditsStr, 10))) {
      setCreditsStr(currentCredits === 0 ? "" : currentCredits.toString());
    } else {
      const val = parseInt(creditsStr, 10);
      const clamped = Math.min(300, Math.max(0, val));
      setCreditsStr(clamped.toString());
      onCreditsChange(clamped);
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] shadow-sm dark:shadow-none relative z-10 transition-all duration-300 overflow-hidden ${isExpanded ? "p-2.5" : "p-2.5"}`}>
      <div
        className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5 overflow-hidden shrink">
          <div className={`flex items-center justify-center w-6 h-6 rounded-full shadow-md shrink-0 border transition-all duration-300 ${isExpanded ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-blue-500/20 border-blue-400/50" : "bg-blue-50/80 dark:bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/25 shadow-none"}`}>
            <span className="text-xs font-black">1</span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <Label className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap truncate cursor-pointer transition-colors duration-300 ${isExpanded ? "text-slate-700 dark:text-slate-200" : "text-slate-500 dark:text-slate-400"}`}>
              Dữ liệu tích lũy
            </Label>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!isExpanded && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-50/50 dark:bg-blue-500/15 px-2 py-1 rounded-lg border border-blue-100/30 dark:border-blue-500/25 whitespace-nowrap shadow-sm dark:shadow-none"
            >
              {currentGPA.toFixed(2)} GPA • {currentCredits} TC
            </motion.span>
          )}
          {isExpanded ? (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onSync();
                  toast.success("Đã đồng bộ dữ liệu thành công", {
                    description: "Thông tin GPA và tín chỉ đã được cập nhật từ tab Nhập điểm.",
                    duration: 2000,
                  });
                }}
                className="h-7 text-[8px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider hover:bg-blue-50 dark:hover:bg-blue-500/15 rounded-xl px-2 gap-1 border border-blue-100/50 dark:border-blue-500/25 shrink-0"
              >
                <RefreshCcw className="h-2.5 w-2.5" strokeWidth={3} />
              </Button>
              <ChevronUp className="h-3 w-3 text-slate-300 dark:text-slate-500" />
            </div>
          ) : (
            <ChevronDown className="h-3 w-3 text-slate-300 dark:text-slate-500" />
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-3 bg-slate-50/50 dark:bg-slate-800/40 p-2.5 rounded-2xl border border-slate-100/50 dark:border-slate-800">
              <div className="space-y-1.5">
                <Input
                  type="text"
                  inputMode="decimal"
                  value={gpaStr}
                  onFocus={e => {
                    setIsGpaFocused(true);
                    e.target.select();
                  }}
                  onBlur={handleGpaBlur}
                  onChange={e => handleGpaChange(e.target.value)}
                  placeholder="0.00"
                  className="h-9 text-[13px] font-black text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 rounded-xl focus:ring-blue-500/20 text-center"
                />
                <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 text-center uppercase tracking-wider leading-tight">Điểm GPA hiện tại</div>
              </div>
              <div className="space-y-1.5">
                <Input
                  type="text"
                  inputMode="numeric"
                  value={creditsStr}
                  onFocus={e => {
                    setIsCreditsFocused(true);
                    e.target.select();
                  }}
                  onBlur={handleCreditsBlur}
                  onChange={e => handleCreditsChange(e.target.value)}
                  placeholder="0"
                  className="h-9 text-[13px] font-black text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 rounded-xl focus:ring-blue-500/20 text-center"
                />
                <div className="text-[9px] font-bold text-slate-400 dark:text-slate-500 text-center uppercase tracking-wider leading-tight">Số tín chỉ tích lũy</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

interface TargetGPAStepProps {
  targetGPA: number;
  onSelect(v: number): void;
  isExpanded: boolean;
  onToggle(): void;
}

const TargetGPAStep = memo(({ targetGPA, onSelect, isExpanded, onToggle }: TargetGPAStepProps) => {
  const [valStr, setValStr] = useState(targetGPA === 0 ? "" : targetGPA.toString());
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setValStr(targetGPA === 0 ? "" : targetGPA.toString());
    }
  }, [targetGPA, isFocused]);

  const handleInputChange = (raw: string) => {
    let sanitized = raw.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    if (parts.length > 2) {
      sanitized = parts[0] + '.' + parts.slice(1).join('');
    }
    setValStr(sanitized);

    if (sanitized === "" || sanitized === ".") {
      return;
    }

    const val = parseFloat(sanitized);
    if (!isNaN(val) && val >= 0 && val <= 4.0) {
      onSelect(val);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (valStr === "" || isNaN(parseFloat(valStr))) {
      setValStr(targetGPA === 0 ? "" : targetGPA.toString());
    } else {
      const val = parseFloat(valStr);
      const clamped = Math.min(4.0, Math.max(0, val));
      setValStr(clamped.toString());
      onSelect(clamped);
    }
  };

  return (
    <div className={`bg-blue-50/30 dark:bg-blue-500/10 border border-blue-100/50 dark:border-blue-500/20 rounded-[1.5rem] shadow-sm dark:shadow-none relative z-10 transition-all duration-300 overflow-hidden ${isExpanded ? "p-2.5" : "p-2.5"}`}>
      <div
        className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-6 h-6 rounded-full shadow-md shrink-0 border transition-all duration-300 ${isExpanded ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-blue-500/20 border-blue-400/50" : "bg-blue-50/80 dark:bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/25 shadow-none"}`}>
            <span className="text-xs font-black">2</span>
          </div>
          <Label className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors duration-300 ${isExpanded ? "text-slate-700 dark:text-slate-200" : "text-slate-500 dark:text-slate-400"}`}>
            Mục tiêu mong muốn
          </Label>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!isExpanded && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[9px] font-black text-blue-600 dark:text-blue-300 bg-white/80 dark:bg-blue-500/15 px-2 py-1 rounded-lg border border-blue-100/30 dark:border-blue-500/25 whitespace-nowrap shadow-sm dark:shadow-none"
            >
              {targetGPA.toFixed(2)} GPA
            </motion.span>
          )}
          {isExpanded ? <ChevronUp className="h-3 w-3 text-blue-300 dark:text-blue-400/70" /> : <ChevronDown className="h-3 w-3 text-blue-300 dark:text-blue-400/70" />}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="bg-white/60 dark:bg-slate-900/50 p-2 pt-3.5 rounded-2xl border border-blue-100/30 dark:border-blue-500/20 space-y-3">
              <div className="relative group">
                <Input
                  type="text"
                  inputMode="decimal"
                  value={valStr}
                  onFocus={e => {
                    setIsFocused(true);
                    e.target.select();
                  }}
                  onBlur={handleBlur}
                  onChange={e => handleInputChange(e.target.value)}
                  placeholder="GPA mục tiêu"
                  className="text-center text-lg font-black text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900/90 border-2 border-blue-100 dark:border-blue-500/30 focus:ring-blue-500/20 rounded-xl h-10 shadow-sm dark:shadow-none transition-all group-hover:border-blue-200 dark:group-hover:border-blue-400/50"
                />
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-500/30 text-[9px] font-black text-blue-600 dark:text-blue-300 uppercase tracking-widest whitespace-nowrap pointer-events-none shadow-sm dark:shadow-none">GPA mục tiêu</div>
              </div>

              <div className="grid grid-cols-4 h-8 bg-white/50 dark:bg-slate-800/70 rounded-lg p-0.5 border border-slate-200/50 dark:border-slate-700/70">
                {GPA_MILESTONES.map(val => (
                  <button
                    key={val}
                    type="button"
                    className={`h-full text-[10px] font-black active:scale-95 transition-all duration-150 rounded-md cursor-pointer ${targetGPA === val
                        ? "bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm"
                        : "text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/30 dark:hover:bg-slate-700/50"
                      }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setValStr(val.toString());
                      onSelect(val);
                    }}
                  >
                    {val.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

const CREDIT_PRESETS = [
  { value: 130, label: "130 TC" },
  { value: 135, label: "135 TC" },
  { value: 140, label: "140 TC" },
];

interface EffortPlanStepProps {
  currentCredits: number;
  remainingCredits: number;
  onTotalChange(total: number): void;
  onRemainingChange(v: number): void;
  isExpanded: boolean;
  onToggle(): void;
}

const EffortPlanStep = memo(({ currentCredits, remainingCredits, onTotalChange, onRemainingChange, isExpanded, onToggle }: EffortPlanStepProps) => {
  const totalVal = currentCredits + remainingCredits;
  const isPresetMatch = CREDIT_PRESETS.some(p => p.value === totalVal);
  const [mode, setMode] = useState<"preset" | "custom">(isPresetMatch || totalVal >= 120 ? "preset" : "custom");
  const [customInputStr, setCustomInputStr] = useState(remainingCredits === 0 ? "" : remainingCredits.toString());
  const [totalCustomStr, setTotalCustomStr] = useState(totalVal === 0 ? "" : totalVal.toString());
  const [isFocused, setIsFocused] = useState(false);
  const [isTotalCustomFocused, setIsTotalCustomFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setCustomInputStr(remainingCredits === 0 ? "" : remainingCredits.toString());
    }
  }, [remainingCredits, isFocused]);

  useEffect(() => {
    if (!isTotalCustomFocused) {
      setTotalCustomStr(totalVal === 0 ? "" : totalVal.toString());
    }
  }, [totalVal, isTotalCustomFocused]);

  const handleSelectPreset = (total: number) => {
    onTotalChange(total);
  };

  const handleCustomChange = (valStr: string) => {
    const sanitized = valStr.replace(/[^0-9]/g, '');
    setCustomInputStr(sanitized);
    if (sanitized === "") return;
    const parsed = parseInt(sanitized, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      onRemainingChange(Math.min(250, parsed));
    }
  };

  return (
    <div className={`bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] shadow-sm dark:shadow-none relative z-10 transition-all duration-300 overflow-hidden ${isExpanded ? "p-2.5" : "p-2.5"}`}>
      <div
        className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-6 h-6 rounded-full shadow-md shrink-0 border transition-all duration-300 ${isExpanded ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-blue-500/20 border-blue-400/50" : "bg-blue-50/80 dark:bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/25 shadow-none"}`}>
            <span className="text-xs font-black">3</span>
          </div>
          <Label className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors duration-300 ${isExpanded ? "text-slate-700 dark:text-slate-200" : "text-slate-500 dark:text-slate-400"}`}>
            Tín chỉ dự kiến học
          </Label>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!isExpanded && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-50/50 dark:bg-blue-500/15 px-2 py-1 rounded-lg border border-blue-100/30 dark:border-blue-500/25 whitespace-nowrap shadow-sm dark:shadow-none"
            >
              {remainingCredits} TC CẦN HỌC
            </motion.span>
          )}
          {isExpanded ? <ChevronUp className="h-3 w-3 text-slate-300 dark:text-slate-500" /> : <ChevronDown className="h-3 w-3 text-slate-300 dark:text-slate-500" />}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="bg-slate-50/50 dark:bg-slate-800/40 p-2.5 rounded-2xl border border-slate-100/50 dark:border-slate-800 space-y-3">
              {/* Segmented Mode Switcher (Text only, no icons) */}
              <div className="grid grid-cols-2 h-7 bg-white dark:bg-slate-900/80 rounded-xl p-0.5 border border-slate-200/60 dark:border-slate-700/70 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setMode("preset")}
                  className={`text-[10px] font-bold rounded-lg active:scale-95 transition-all duration-150 cursor-pointer ${
                    mode === "preset"
                      ? "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-black shadow-2xs border border-blue-200/50 dark:border-blue-500/30"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Theo chuẩn toàn khóa
                </button>
                <button
                  type="button"
                  onClick={() => setMode("custom")}
                  className={`text-[10px] font-bold rounded-lg active:scale-95 transition-all duration-150 cursor-pointer ${
                    mode === "custom"
                      ? "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 font-black shadow-2xs border border-blue-200/50 dark:border-blue-500/30"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Tự nhập số tín
                </button>
              </div>

              {/* Mode 1: Theo chuẩn toàn khóa */}
              {mode === "preset" ? (
                <div className="space-y-3 pt-1">
                  {/* Ô số trung tâm */}
                  <div className="relative group">
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={totalCustomStr}
                      onFocus={(e) => {
                        setIsTotalCustomFocused(true);
                        e.target.select();
                      }}
                      onBlur={() => {
                        setIsTotalCustomFocused(false);
                        const parsed = parseInt(totalCustomStr, 10);
                        if (isNaN(parsed) || parsed < currentCredits) {
                          onTotalChange(currentCredits + (remainingCredits > 0 ? remainingCredits : 0));
                        } else {
                          onTotalChange(Math.min(300, Math.max(currentCredits, parsed)));
                        }
                      }}
                      onChange={(e) => {
                        const s = e.target.value.replace(/[^0-9]/g, '');
                        setTotalCustomStr(s);
                        if (s === "") return;
                        const val = parseInt(s, 10);
                        if (!isNaN(val) && val >= currentCredits) {
                          onTotalChange(val);
                        }
                      }}
                      placeholder="135"
                      className="text-center text-lg font-black text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900/90 border-2 border-blue-100 dark:border-blue-500/30 focus:ring-blue-500/20 rounded-xl h-10 shadow-sm dark:shadow-none transition-all group-hover:border-blue-200 dark:group-hover:border-blue-400/50"
                    />
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-500/30 text-[9px] font-black text-blue-600 dark:text-blue-300 uppercase tracking-widest whitespace-nowrap pointer-events-none shadow-xs dark:shadow-none">
                      Tổng tín chỉ toàn khóa
                    </div>
                  </div>

                  {/* Dải nút bấm nhanh chuẩn HUFLIT (130 / 135 / 140) */}
                  <div className="grid grid-cols-3 h-8 bg-white/60 dark:bg-slate-900/60 rounded-lg p-0.5 border border-slate-200/60 dark:border-slate-700/70 shadow-2xs">
                    {CREDIT_PRESETS.map((p) => {
                      const isSelected = totalVal === p.value;
                      return (
                        <button
                          key={p.value}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTotalCustomStr(p.value.toString());
                            handleSelectPreset(p.value);
                          }}
                          className={`h-full text-[10px] font-black active:scale-95 transition-all duration-150 rounded-md cursor-pointer ${
                            isSelected
                              ? "bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm border border-blue-100 dark:border-blue-500"
                              : "text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-slate-800/60"
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Khung tóm tắt kết quả */}
                  <div className="py-1.5 px-2.5 bg-white dark:bg-slate-900/70 rounded-xl border border-blue-100/60 dark:border-slate-700/70 flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 shadow-2xs">
                    <span>Đã tích lũy: <b className="text-slate-900 dark:text-slate-100">{currentCredits} TC</b></span>
                    <span className="text-slate-300 dark:text-slate-600">|</span>
                    <span>Cần học thêm: <b className="text-blue-600 dark:text-blue-400 font-extrabold">{remainingCredits} TC</b></span>
                  </div>
                </div>
              ) : (
                /* Mode 2: Tự nhập số tín dự kiến (Theo kỳ / năm) */
                <div className="space-y-2 pt-1">
                  <div className="relative group">
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={customInputStr}
                      onFocus={(e) => {
                        setIsFocused(true);
                        e.target.select();
                      }}
                      onBlur={() => {
                        setIsFocused(false);
                        const parsed = parseInt(customInputStr, 10);
                        if (isNaN(parsed)) {
                          onRemainingChange(0);
                        } else {
                          onRemainingChange(Math.min(200, Math.max(0, parsed)));
                        }
                      }}
                      onChange={e => handleCustomChange(e.target.value)}
                      placeholder="Ví dụ: 30"
                      className="text-center text-lg font-black text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900/90 border-2 border-blue-100 dark:border-blue-500/30 focus:ring-blue-500/20 rounded-xl h-10 shadow-sm dark:shadow-none transition-all group-hover:border-blue-200 dark:group-hover:border-blue-400/50"
                    />
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-blue-100 dark:border-blue-500/30 text-[9px] font-black text-blue-600 dark:text-blue-300 uppercase tracking-widest whitespace-nowrap pointer-events-none shadow-xs dark:shadow-none">
                      Số tín chỉ dự kiến học
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium text-center leading-tight">
                    Phù hợp khi lập kế hoạch cho 1 học kỳ (15–20 TC) hoặc 1 năm học
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

interface ImprovementStepProps {
  retakes: RoadmapState["retakes"];
  onAddRetake(): void;
  onRemoveRetake(id: string): void;
  onUpdateRetake(id: string, field: string, value: unknown): void;
  manualImprovableCourses: { name: string; credits: number; grade: string; gpa: number }[];
  onToggleFromManual(course: { name: string; credits: number; grade: string }): void;
  isExpanded: boolean;
  onToggle(): void;
}

const ImprovementStep = memo(({ retakes, onAddRetake, onRemoveRetake, onUpdateRetake, manualImprovableCourses, onToggleFromManual, isExpanded, onToggle }: ImprovementStepProps) => {
  return (
    <div className={`bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-[1.5rem] shadow-sm dark:shadow-none relative z-10 transition-all duration-300 overflow-hidden ${isExpanded ? "p-2.5" : "p-2.5"}`}>
      <div
        className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-6 h-6 rounded-full shadow-md shrink-0 border transition-all duration-300 ${isExpanded ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-blue-500/20 border-blue-400/50" : "bg-blue-50/80 dark:bg-blue-500/15 text-blue-500 dark:text-blue-400 border-blue-100 dark:border-blue-500/25 shadow-none"}`}>
            <span className="text-xs font-black">4</span>
          </div>
          <Label className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors duration-300 ${isExpanded ? "text-blue-700 dark:text-blue-300" : "text-blue-500/80 dark:text-blue-400/80"}`}>
            Học cải thiện
          </Label>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {!isExpanded && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[9px] font-black text-blue-600 dark:text-blue-300 bg-blue-50/50 dark:bg-blue-500/15 px-2 py-1 rounded-lg border border-blue-100/30 dark:border-blue-500/25 whitespace-nowrap shadow-sm dark:shadow-none"
            >
              {retakes.length} MÔN CẢI THIỆN
            </motion.span>
          )}
          {isExpanded ? <ChevronUp className="h-3 w-3 text-blue-300 dark:text-blue-400/70" /> : <ChevronDown className="h-3 w-3 text-blue-300 dark:text-blue-400/70" />}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0, marginTop: 0 }}
            animate={{ height: "auto", opacity: 1, marginTop: 8 }}
            exit={{ height: 0, opacity: 0, marginTop: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-1">
              <RetakeList
                retakes={retakes}
                onAdd={onAddRetake}
                onRemove={onRemoveRetake}
                onUpdate={onUpdateRetake}
                manualImprovableCourses={manualImprovableCourses}
                onToggleFromManual={onToggleFromManual}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
