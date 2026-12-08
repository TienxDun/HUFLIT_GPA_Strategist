"use client";

import { memo, useState } from "react";
import { ChevronDown, LayoutDashboard, RotateCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface InitialStatsCardProps {
  initialGPA: number;
  initialCredits: number;
  onUpdateGPA: (val: number) => void;
  onUpdateCredits: (val: number) => void;
  onReset: () => void;
  defaultCollapsedOnMobile?: boolean;
  hideChildrenOnMobile?: boolean;
  children?: React.ReactNode;
}

const InitialStatsCard = memo(({
  initialGPA,
  initialCredits,
  onUpdateGPA,
  onUpdateCredits,
  onReset,
  defaultCollapsedOnMobile = false,
  hideChildrenOnMobile = false,
  children,
}: InitialStatsCardProps) => {
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isInputsExpanded, setIsInputsExpanded] = useState<boolean>(
    () => initialGPA > 0 || initialCredits > 0 || !defaultCollapsedOnMobile
  );

  const hasBaseline = initialGPA > 0 || initialCredits > 0;
  const showInputsOnMobile = isInputsExpanded || hasBaseline || !defaultCollapsedOnMobile;
  const showResetButton = hasBaseline || !defaultCollapsedOnMobile;

  return (
    <Card className="ring-0 border border-slate-300 dark:border-slate-800 bg-white dark:bg-card shadow-xl shadow-blue-500/5 dark:shadow-none py-0 overflow-hidden">
      <CardHeader
        onClick={() => {
          if (defaultCollapsedOnMobile) {
            setIsInputsExpanded((prev) => !prev);
          }
        }}
        className={`py-2.5 px-4 bg-slate-50/50 dark:bg-slate-800/40 flex flex-row items-center justify-between space-y-0 ${
          showInputsOnMobile ? "border-b border-slate-200 dark:border-slate-800" : "lg:border-b lg:border-slate-200 lg:dark:border-slate-800"
        } ${defaultCollapsedOnMobile ? "cursor-pointer lg:cursor-default" : ""}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-blue-50/50 dark:bg-blue-500/15 backdrop-blur-sm p-1.5 rounded-lg border border-blue-100/50 dark:border-blue-500/25 shadow-sm dark:shadow-none shrink-0">
            <LayoutDashboard className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-sm text-slate-800 dark:text-slate-100 font-bold tracking-tight leading-tight">
              Điểm nền tích lũy
            </CardTitle>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight truncate">
              Nếu bạn đã có GPA từ các kỳ trước
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          {showResetButton && (
            <Dialog open={isResetOpen} onOpenChange={setIsResetOpen}>
              <DialogTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Xóa dữ liệu điểm"
                    className="h-7 w-7 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-500/15 rounded-lg transition-all"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </Button>
                }
              />
              <DialogContent className="w-[92vw] sm:w-[95vw] max-w-[340px] rounded-3xl p-6 border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-popover/95 backdrop-blur-xl shadow-2xl">
                <DialogHeader className="space-y-3">
                  <div className="h-12 w-12 rounded-2xl bg-red-50 dark:bg-rose-500/15 text-red-500 dark:text-rose-400 flex items-center justify-center border border-red-100 dark:border-rose-500/25 mx-auto mb-2">
                    <RotateCcw className="h-6 w-6" />
                  </div>
                  <DialogTitle className="text-center text-lg font-bold text-slate-800 dark:text-slate-100">
                    Xác nhận xóa dữ liệu?
                  </DialogTitle>
                  <DialogDescription className="text-center text-slate-500 dark:text-slate-400 text-sm font-medium">
                    Hành động này sẽ xóa toàn bộ điểm số và cài đặt hiện tại. Bạn không thể hoàn tác.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6 flex flex-row gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsResetOpen(false)}
                    className="flex-1 rounded-2xl border-slate-200 dark:border-slate-700 font-bold text-slate-600 dark:text-slate-300 h-11 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    Hủy
                  </Button>
                  <Button
                    onClick={() => {
                      onReset();
                      setIsResetOpen(false);
                    }}
                    className="flex-1 rounded-2xl font-bold bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/30 h-11 transition-all active:scale-95"
                  >
                    Xóa hết
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {defaultCollapsedOnMobile && (
            <button
              type="button"
              onClick={() => setIsInputsExpanded((prev) => !prev)}
              aria-label={showInputsOnMobile ? "Thu gọn điểm nền" : "Mở rộng điểm nền"}
              className="lg:hidden flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-all duration-150"
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  showInputsOnMobile ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      </CardHeader>

      <CardContent
        className={`px-4 space-y-3 ${
          showInputsOnMobile ? "pt-2.5 pb-3 block" : "hidden lg:block lg:pt-2.5 lg:pb-3"
        }`}
      >
        <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="initial-gpa"
                className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ps-1"
              >
                GPA Hiện tại
              </Label>
              <Input
                id="initial-gpa"
                type="number"
                step="0.01"
                className="bg-white dark:bg-slate-900/80 border-slate-300 dark:border-slate-700 rounded-xl h-9 text-center font-bold text-blue-600 dark:text-blue-400 placeholder:text-slate-500 shadow-sm dark:shadow-none focus:ring-1 focus:ring-blue-500 transition-all"
                value={initialGPA || ""}
                onChange={(e) => onUpdateGPA(parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="initial-credits"
                className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ps-1"
              >
                Tích lũy
              </Label>
              <Input
                id="initial-credits"
                type="number"
                className="bg-white dark:bg-slate-900/80 border-slate-300 dark:border-slate-700 rounded-xl h-9 text-center font-bold text-blue-600 dark:text-blue-400 placeholder:text-slate-500 shadow-sm dark:shadow-none focus:ring-1 focus:ring-blue-500 transition-all"
                value={initialCredits || ""}
                onChange={(e) => onUpdateCredits(parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
          </div>
        </div>
        {children && (
          <div className={hideChildrenOnMobile ? "hidden lg:block pt-0.5" : "pt-0.5"}>
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
});

InitialStatsCard.displayName = "InitialStatsCard";

export default InitialStatsCard;
