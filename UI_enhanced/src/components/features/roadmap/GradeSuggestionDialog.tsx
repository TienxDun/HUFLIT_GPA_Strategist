"use client";

import { useMemo, useState } from "react";
import { Check, Lightbulb, Plus, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Course {
  name: string;
  credits: number;
  grade: string;
  gpa: number;
}

interface GradeSuggestionDialogProps {
  courses: Course[];
  retakes: { name?: string }[];
  onToggle: (course: { name: string; credits: number; grade: string }) => void;
}

interface GradeStyle {
  badge: string;
  priority: string;
  plusPill: string;
}

function getGradeStyle(grade: string): GradeStyle {
  if (grade === "F") {
    return {
      badge:
        "bg-rose-50 text-rose-600 border-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
      priority: "Ưu tiên cao",
      plusPill:
        "bg-rose-50 text-rose-600 border-rose-200/80 group-hover/card:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 dark:group-hover/card:bg-rose-500/25",
    };
  }
  if (grade === "D" || grade === "D+") {
    return {
      badge:
        "bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
      priority: "Nên cải thiện",
      plusPill:
        "bg-amber-50 text-amber-700 border-amber-200/80 group-hover/card:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 dark:group-hover/card:bg-amber-500/25",
    };
  }
  return {
    badge:
      "bg-sky-50 text-sky-700 border-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/25",
    priority: "Cải thiện thêm",
    plusPill:
      "bg-sky-50 text-sky-700 border-sky-200/80 group-hover/card:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30 dark:group-hover/card:bg-sky-500/25",
  };
}

export function GradeSuggestionDialog({
  courses,
  retakes,
  onToggle,
}: GradeSuggestionDialogProps) {
  const [search, setSearch] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<string>("ALL");

  const availableGrades = useMemo(() => {
    const gradeMap = new Map<string, number>();
    courses.forEach((c) => {
      if (!gradeMap.has(c.grade)) {
        gradeMap.set(c.grade, c.gpa);
      }
    });
    return Array.from(gradeMap.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([grade]) => grade);
  }, [courses]);

  const activeGrade =
    selectedGrade !== "ALL" && availableGrades.includes(selectedGrade)
      ? selectedGrade
      : "ALL";

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return courses.filter((c) => {
      if (activeGrade !== "ALL" && c.grade !== activeGrade) return false;
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.grade.toLowerCase().includes(query)
      );
    });
  }, [courses, search, activeGrade]);

  const groupedCourses = useMemo(() => {
    const groups: Record<string, Course[]> = {};
    filteredCourses.forEach((c) => {
      if (!groups[c.grade]) groups[c.grade] = [];
      groups[c.grade].push(c);
    });
    return Object.entries(groups).sort((a, b) => {
      const gpaA = courses.find((c) => c.grade === a[0])?.gpa ?? 0;
      const gpaB = courses.find((c) => c.grade === b[0])?.gpa ?? 0;
      return gpaA - gpaB;
    });
  }, [filteredCourses, courses]);

  const { selectedCount, selectedCredits } = useMemo(() => {
    let count = 0;
    let credits = 0;
    courses.forEach((c) => {
      if (retakes.some((r) => r.name === c.name)) {
        count += 1;
        credits += c.credits;
      }
    });
    return { selectedCount: count, selectedCredits: credits };
  }, [courses, retakes]);

  const showSearch = courses.length > 3;
  const showGradeFilter = availableGrades.length > 1;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-tight bg-white dark:bg-slate-800/80 border-blue-200 dark:border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:border-blue-300 dark:hover:border-blue-500/50 rounded-xl px-2 gap-1 shadow-sm dark:shadow-none transition-all cursor-pointer"
          >
            <Lightbulb className="h-3 w-3" strokeWidth={3} /> Xem tất cả
          </Button>
        }
      />

      <DialogContent
        className={`w-[95vw] sm:max-w-xl max-h-[85vh] ${
          showSearch || showGradeFilter ? "min-h-[min(540px,78vh)]" : ""
        } rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-0 gap-0 overflow-hidden bg-white dark:bg-card flex flex-col`}
      >
        {/* Header */}
        <div className="px-5 pt-5 pb-4 sm:px-6 sm:pt-6 space-y-3.5 shrink-0 border-b border-slate-100 dark:border-slate-800">
          <div className="space-y-1 pr-10">
            <div className="flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Cải thiện điểm số
              </span>
            </div>
            <DialogTitle className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-slate-100">
              Gợi ý từ bảng điểm
            </DialogTitle>
          </div>

          {(showSearch || showGradeFilter) && (
            <div className="space-y-2.5">
              {showSearch && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                  <Input
                    placeholder="Tìm môn học hoặc điểm chữ..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 pr-8 h-9.5 bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl text-xs sm:text-sm font-medium focus-visible:ring-blue-500/20"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

              {showGradeFilter && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedGrade("ALL")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      activeGrade === "ALL"
                        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    Tất cả ({courses.length})
                  </button>
                  {availableGrades.map((grade) => {
                    const isSelected = activeGrade === grade;
                    return (
                      <button
                        key={grade}
                        type="button"
                        onClick={() =>
                          setSelectedGrade(isSelected ? "ALL" : grade)
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 text-white dark:bg-blue-500"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        }`}
                      >
                        Điểm {grade}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Course list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5 custom-scrollbar">
          {groupedCourses.length > 0 ? (
            <div className="space-y-5">
              {groupedCourses.map(([grade, group]) => {
                const style = getGradeStyle(grade);
                return (
                  <div key={grade} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Badge
                          variant="outline"
                          className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold border ${style.badge}`}
                        >
                          Điểm {grade}
                        </Badge>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {style.priority}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                        {group.length} môn
                      </span>
                    </div>

                    <div
                      className={`grid gap-2.5 ${
                        group.length === 1
                          ? "grid-cols-1"
                          : "grid-cols-1 sm:grid-cols-2"
                      }`}
                    >
                      {group.map((c, i) => {
                        const isAdded = retakes.some((r) => r.name === c.name);
                        const gain = Math.max(0, 4 - c.gpa);
                        return (
                          <button
                            key={`${c.name}-${i}`}
                            type="button"
                            onClick={() => onToggle(c)}
                            className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border transition-all text-left group/card cursor-pointer ${
                              isAdded
                                ? "bg-blue-50/80 border-blue-300 text-slate-900 dark:bg-blue-500/15 dark:border-blue-500/40 dark:text-slate-100"
                                : "bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-500/40 hover:bg-slate-50/80 dark:hover:bg-slate-800/70"
                            }`}
                          >
                            <div className="flex flex-col gap-0.5 min-w-0">
                              <span className="text-[13px] font-bold truncate leading-snug">
                                {c.name}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums truncate">
                                {c.credits} TC · GPA {c.gpa.toFixed(1)}
                                {c.gpa < 4 ? ` · +${gain.toFixed(1)}đ` : ""}
                              </span>
                            </div>

                            <span
                              className={`shrink-0 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                                isAdded
                                  ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:border-blue-500"
                                  : style.plusPill
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                  <span>Đã thêm</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                                  <span>Thêm</span>
                                </>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                <Search className="h-5 w-5" />
              </div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Không tìm thấy môn học phù hợp
              </p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 sm:px-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums truncate">
            Đã chọn{" "}
            <strong className="font-extrabold text-slate-900 dark:text-slate-100">
              {selectedCount}/{courses.length}
            </strong>{" "}
            môn
            {selectedCount > 0 && (
              <span className="text-slate-500 dark:text-slate-400">
                {" "}
                · {selectedCredits} TC
              </span>
            )}
          </div>

          <DialogClose
            render={
              <Button
                size="sm"
                className="h-9 px-5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shrink-0"
              />
            }
          >
            Xong
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
