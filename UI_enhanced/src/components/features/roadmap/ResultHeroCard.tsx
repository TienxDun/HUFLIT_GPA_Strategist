"use client";

import { AlertCircle, TrendingUp, Share2 } from "lucide-react";
import { memo } from "react";
import { Button } from "@/components/ui/button";
import type { RoadmapComputed } from "@/hooks/useRoadmapState";
import {
  getStatusTextColor,
  getStatusBorderColor,
  isStatusNegative,
  getStatusLabel,
  getDisplayGPA,
  getDisplayLabel,
} from "@/lib/roadmap-utils";
import { AnimatedNumber } from "@/components/ui/animated-number";

interface ResultHeroCardProps {
  result: RoadmapComputed["result"];
  status: RoadmapComputed["status"];
  maxPossibleGPA: number;
  targetGPA: number;
  currentCredits: number;
  hasRetakes?: boolean;
  onShare?: () => void;
}

export const ResultHeroCard = memo(({ result, status, maxPossibleGPA, targetGPA, currentCredits, hasRetakes = false, onShare }: ResultHeroCardProps) => {
  const textColor = getStatusTextColor(status);
  const borderColor = getStatusBorderColor(status);
  const isNegative = isStatusNegative(status);

  return (
    <div className={`relative px-4 py-2.5 sm:px-5 sm:py-2.5 border shadow-sm dark:shadow-none overflow-hidden bg-white dark:bg-card transition-all duration-700 rounded-[2rem] flex flex-col items-center text-center space-y-4 ${borderColor}`}>
      {onShare && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onShare}
          className="hidden sm:flex absolute top-3 right-3 sm:top-4 sm:right-4 h-8 text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-700 dark:hover:text-blue-300 rounded-xl px-2 sm:px-3 gap-1.5 border border-blue-100/50 dark:border-blue-500/25 shadow-sm dark:shadow-none transition-all active:scale-95 group"
          title="Chia sẻ lộ trình này"
        >
          <Share2 className="h-3.5 w-3.5 group-hover:rotate-12 transition-transform" />
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider">Chia sẻ</span>
        </Button>
      )}
      <GPADisplay 
        status={status} 
        requiredGPA={result.requiredGPA} 
        projectedGPA={result.projectedGPA}
        textColor={textColor}
        hasRetakes={hasRetakes}
        newCredits={result.newCredits}
      />
      <StatusBadge 
        status={status} 
        maxPossibleGPA={maxPossibleGPA} 
        targetGPA={targetGPA}
        textColor={textColor} 
        isNegative={isNegative}
        newCredits={result.newCredits}
      />
      <StatsRow 
        result={result} 
        status={status} 
        maxPossibleGPA={maxPossibleGPA} 
        targetGPA={targetGPA} 
        currentCredits={currentCredits} 
      />
    </div>
  );
});

ResultHeroCard.displayName = "ResultHeroCard";

interface GPADisplayProps {
  status: ResultHeroCardProps["status"];
  requiredGPA: number;
  projectedGPA?: number;
  textColor: string;
  hasRetakes: boolean;
  newCredits: number;
}

const GPADisplay = memo(({ status, requiredGPA, projectedGPA, textColor, hasRetakes, newCredits }: GPADisplayProps) => {
  const isAchieved = status === "achieved";
  const displayVal = getDisplayGPA(status, requiredGPA);
  const isNumeric = isAchieved || !isNaN(Number(displayVal));

  const getAchievedLabel = () => {
    if (hasRetakes && newCredits > 0) return "GPA Dự kiến tốt nghiệp";
    if (hasRetakes) return "GPA Dự kiến sau cải thiện";
    if (newCredits > 0) return "GPA Tối thiểu khi tốt nghiệp";
    return "GPA Dự kiến";
  };

  return (
    <div className="space-y-1">
      <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em]">
        {isAchieved ? getAchievedLabel() : getDisplayLabel(status)}
      </div>
      <div className={`${isNumeric ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"} font-black tracking-tighter py-0.5 ${textColor}`}>
        {isAchieved ? (
          <div className="flex items-center justify-center gap-2">
            <AnimatedNumber value={projectedGPA ?? 0} precision={2} />
            <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 tracking-normal border border-emerald-200 dark:border-emerald-500/30 shadow-2xs">
              ĐẠT
            </span>
          </div>
        ) : isNumeric ? (
          <AnimatedNumber value={requiredGPA} precision={2} />
        ) : (
          displayVal
        )}
      </div>
    </div>
  );
});

GPADisplay.displayName = "GPADisplay";

interface StatusBadgeProps {
  status: ResultHeroCardProps["status"];
  maxPossibleGPA: number;
  targetGPA: number;
  textColor: string;
  isNegative: boolean;
  newCredits: number;
}

const StatusBadge = memo(({ status, maxPossibleGPA, targetGPA, textColor, isNegative, newCredits }: StatusBadgeProps) => {
  const label = status === "achieved"
    ? (newCredits > 0 
        ? `Đã đạt mục tiêu đề ra • Chỉ cần qua môn (≥ 1.0) để tốt nghiệp` 
        : `Đã đạt mục tiêu đề ra • Chuẩn ra trường ≥ ${targetGPA.toFixed(2)}`)
    : getStatusLabel(status, maxPossibleGPA);
  const parts = label.split(' • ');

  return (
    <div className={`flex items-center justify-center gap-2 ${textColor}`}>
      {isNegative ? <AlertCircle className="h-4 w-4 shrink-0" /> : <TrendingUp className="h-4 w-4 shrink-0" />}
      <div className="flex flex-col sm:flex-row items-center sm:gap-1.5 text-center sm:text-left">
        {parts.map((part, i) => (
          <div key={i} className="flex items-center">
            <span className="font-black text-[10px] uppercase tracking-[0.15em] leading-tight">
              {part}
            </span>
            {i === 0 && parts.length > 1 && (
              <span className="hidden sm:inline mx-1 opacity-50">•</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

StatusBadge.displayName = "StatusBadge";

interface StatsRowProps {
  result: ResultHeroCardProps["result"];
  status: ResultHeroCardProps["status"];
  maxPossibleGPA: number;
  targetGPA: number;
  currentCredits: number;
}

const StatsRow = memo(({ result, status, maxPossibleGPA, targetGPA, currentCredits }: StatsRowProps) => {
  const isImpossible = status === "impossible";

  return (
    <div className="w-full space-y-3">
      <div className="grid grid-cols-3 gap-1 sm:gap-4 w-full pt-4 border-t border-slate-100 dark:border-slate-800">
        <StatItem
          label="TC Hiện tại"
          value={currentCredits}
          subtitle="Đã tích lũy"
        />
        <StatItem
          label="TC Sẽ học"
          value={result.totalEffortCredits}
          subtitle="Mới & cải thiện"
        />
        <StatItem
          label={isImpossible ? "GPA Tối đa" : "GPA Mục tiêu"}
          value={isImpossible ? maxPossibleGPA : targetGPA}
          precision={2}
          subtitle={isImpossible ? "Khả năng cao nhất" : "Mục tiêu ra trường"}
        />
      </div>
      
      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800/70 rounded-full border border-slate-100 dark:border-slate-700/70">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest">Tổng tín chỉ khi tốt nghiệp:</span>
        <span className="text-[10px] font-black text-blue-600 dark:text-blue-400">
          <AnimatedNumber value={result.totalFutureCredits} suffix=" TC" />
        </span>
      </div>
    </div>
  );
});

StatsRow.displayName = "StatsRow";

interface StatItemProps {
  label: string;
  value: number;
  precision?: number;
  subtitle: string;
}

const StatItem = memo(({ label, value, precision = 0, subtitle }: StatItemProps) => {
  return (
    <div className="space-y-0">
      <div className="text-[9px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-[0.1em]">{label}</div>
      <div className="text-2xl font-black text-slate-900 dark:text-slate-100 leading-none py-1">
        <AnimatedNumber value={value} precision={precision} />
      </div>
      <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold leading-tight">{subtitle}</div>
    </div>
  );
});

StatItem.displayName = "StatItem";
