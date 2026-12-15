"use client";

import { cn } from "@/lib/utils";

export function MetaBadge({ className, label }: { className: string; label: string }) {
  return (
    <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase", className)}>
      {label}
    </span>
  );
}
