"use client";

export function SectionLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-[260px] overflow-hidden rounded-2xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-card shadow-sm dark:shadow-none"
        >
          <div className="h-28 animate-pulse bg-slate-100 dark:bg-slate-800" />
          <div className="space-y-3 p-4">
            <div className="flex gap-2">
              <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-50 dark:bg-slate-800/60" />
          </div>
        </div>
      ))}
    </div>
  );
}
