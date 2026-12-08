"use client";

import { memo } from "react";
import { GraduationCap, HelpCircle, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Semester, Course } from "@/lib/gpa-engine";
import CourseRow from "./CourseRow";
import { AnimatedNumber } from "@/components/ui/animated-number";

interface SemesterCardProps {
  sem: Semester;
  sIdx: number;
  onUpdateName: (idx: number, name: string) => void;
  onRemoveSemester: (idx: number) => void;
  onAddCourse: (semIdx: number) => void;
  onUpdateCourse: (semIdx: number, courseIdx: number, field: keyof Course, value: any) => void;
  onRemoveCourse: (semIdx: number, courseIdx: number) => void;
  isOnlySemester: boolean;
  semStats?: {
    gpa: number;
    isWarning: boolean;
    passedCredits: number;
    failedCredits: number;
    cumulativeCredits: number;
    cumulativeGPA: number;
  };
}

const SemesterCard = memo(({
  sem,
  sIdx,
  onUpdateName,
  onRemoveSemester,
  onAddCourse,
  onUpdateCourse,
  onRemoveCourse,
  isOnlySemester,
  semStats
}: SemesterCardProps) => {

  return (
    <div className="space-y-4">
      <Card className="ring-0 border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-card/90 backdrop-blur-xl shadow-xl shadow-blue-500/5 dark:shadow-none hover:shadow-blue-500/10 transition-all duration-500 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300 gap-0 py-0">
        <CardHeader className="bg-white dark:bg-card border-b border-slate-100 dark:border-slate-800 py-3 !pb-3 px-4 flex flex-row items-center justify-between group/header transition-all hover:bg-slate-50/30 dark:hover:bg-slate-800/40">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-blue-50/50 dark:bg-blue-500/15 backdrop-blur-sm border border-blue-100/50 dark:border-blue-500/25 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm dark:shadow-none shrink-0 group-hover/header:scale-105 transition-transform duration-300">
              <GraduationCap className="h-4 w-4" />
            </div>
            
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">Học kỳ {String(sIdx + 1).padStart(2, '0')}</span>
                <div className="h-3 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
              </div>
              
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Input
                  value={sem.name}
                  onChange={(e) => onUpdateName(sIdx, e.target.value)}
                  className="bg-transparent dark:bg-transparent border-none text-sm font-black text-slate-800 dark:text-slate-100 p-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-auto w-full placeholder:text-slate-400 truncate"
                  placeholder="Tên học kỳ..."
                />
                {semStats?.isWarning && (
                  <div className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" title="Cảnh báo học tập" />
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 ms-4">
            <Button
              variant="ghost"
              size="icon"
              disabled={isOnlySemester}
              onClick={() => onRemoveSemester(sIdx)}
              className="h-8 w-8 text-slate-400 hover:text-red-500 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-500/15 transition-all rounded-lg opacity-70 sm:opacity-0 sm:group-hover/header:opacity-100"
              aria-label={`Xóa học kỳ ${sIdx + 1}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 pb-1">
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900/50 shadow-sm dark:shadow-none mx-1 mt-2">
            <Table>
              <TableHeader className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider ps-2 sm:ps-6 py-2">Môn học</TableHead>
                  <TableHead className="w-[14%] sm:w-[15%] text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-center py-2 px-1">Tín</TableHead>
                  <TableHead className="w-[18%] text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-center py-2 px-1">Điểm</TableHead>
                  <TableHead className="w-[16%] sm:w-[16%] text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider text-center py-2 px-1">
                    <div 
                      className="inline-flex items-center justify-center gap-1 cursor-help"
                      title="Chỉ áp dụng cho môn có điểm từ C+ trở xuống. Chọn điểm cũ ở đây và điền điểm mới kỳ vọng ở cột Điểm."
                    >
                      <span className="hidden sm:inline">Học Lại</span>
                      <span className="sm:hidden">HL</span>
                      <HelpCircle className="w-3 h-3 text-slate-400 dark:text-slate-500 hover:text-blue-500 dark:hover:text-blue-400 transition-colors hidden sm:inline" />
                    </div>
                  </TableHead>
                  <TableHead className="w-[8%] text-right pe-2 sm:pe-5 py-2"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sem.courses.map((course, cIdx) => (
                  <CourseRow
                    key={cIdx}
                    course={course}
                    sIdx={sIdx}
                    cIdx={cIdx}
                    onUpdate={onUpdateCourse}
                    onRemove={onRemoveCourse}
                  />
                ))}
              </TableBody>
            </Table>

            <div className="py-2 bg-slate-50/30 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onAddCourse(sIdx)}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-100/50 dark:hover:bg-blue-500/15 font-bold text-xs gap-2 h-8 px-4 rounded-lg transition-all"
                aria-label="Thêm môn học mới"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm môn học
              </Button>
            </div>
          </div>

          {semStats && (
            <div className="px-1 pt-1.5 pb-2">
              <div className="bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 grid grid-cols-2 lg:grid-cols-5 gap-2">
                <div className="flex flex-col items-center justify-center py-0.5">
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">Tín chỉ đạt</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    <AnimatedNumber value={semStats.passedCredits} precision={0} />
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center py-0.5 border-l border-slate-200/60 dark:border-slate-800">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider mb-0.5 ${semStats.failedCredits > 0 ? "text-rose-400" : "text-slate-400 dark:text-slate-500"}`}>Tín chỉ rớt</span>
                  <span className={`text-sm font-bold ${semStats.failedCredits > 0 ? "text-rose-500 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`}>
                    <AnimatedNumber value={semStats.failedCredits} precision={0} />
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center py-0.5 border-l border-slate-200/60 dark:border-slate-800">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider mb-0.5 ${semStats.isWarning ? "text-rose-400" : "text-blue-400"}`}>GPA Học kỳ</span>
                  <span className={`text-sm font-bold ${semStats.isWarning ? "text-rose-500 dark:text-rose-400" : "text-blue-600 dark:text-blue-400"}`}>
                    <AnimatedNumber value={semStats.gpa} precision={2} />
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center py-0.5 border-l border-slate-200/60 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">TC Tích lũy</span>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    <AnimatedNumber value={semStats.cumulativeCredits} precision={0} />
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center py-1 bg-white dark:bg-blue-500/10 rounded-xl border border-blue-200/80 dark:border-blue-500/25 shadow-sm dark:shadow-none shadow-blue-500/5 col-span-2 lg:col-span-1">
                  <span className="text-[10px] font-semibold text-blue-600/80 dark:text-blue-300 uppercase tracking-wider mb-0.5">GPA Tích lũy</span>
                  <span className="text-sm font-black text-blue-700 dark:text-blue-400 tracking-tight">
                    <AnimatedNumber value={semStats.cumulativeGPA} precision={2} />
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

SemesterCard.displayName = "SemesterCard";

export default SemesterCard;
