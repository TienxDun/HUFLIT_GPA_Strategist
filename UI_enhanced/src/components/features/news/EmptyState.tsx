"use client";

import { type ReactNode } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyState({
  icon,
  title,
  description,
  onRefresh,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-card px-5 py-14 text-center text-slate-400 dark:text-slate-500">
      {icon}
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-base">{title}</h3>
      <p className="mt-1 max-w-sm text-sm">{description}</p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRefresh}
        className="mt-4 h-9 rounded-xl border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
        Tải lại
      </Button>
    </div>
  );
}
