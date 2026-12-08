import React, { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Building2, ExternalLink, CalendarRange } from "lucide-react";
import { ROOM_CODES } from "./scale-constants";

export const RoomCodeTable = memo(() => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none overflow-hidden bg-white dark:bg-card gap-0 py-0">
      {/* Header gọn 1 dòng */}
      <CardHeader className="py-3 px-3.5 sm:px-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="bg-blue-500/10 dark:bg-blue-500/15 p-1 rounded-lg shrink-0">
              <Building2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={2} aria-hidden="true" />
            </div>
            <CardTitle className="text-[11px] sm:text-[12px] text-slate-800 dark:text-slate-100 font-bold uppercase tracking-wider truncate">
              Ký hiệu Phòng học &amp; Cơ sở
            </CardTitle>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 ring-1 ring-slate-200/70 dark:ring-slate-700">
            <CalendarRange className="h-3 w-3 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            Cập nhật 15/09/2025 · 4 cơ sở
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* 4 thẻ cơ sở xếp thành 1 hàng ngang trên desktop */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 sm:p-3.5">
          {ROOM_CODES.map((item) => (
            <li
              key={item.code}
              className="group flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/50 p-3 transition-all duration-150 hover:border-blue-200/80 dark:hover:border-blue-500/40 hover:bg-white dark:hover:bg-slate-800/70 hover:shadow-sm dark:hover:shadow-none"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-6 px-2 items-center justify-center rounded-md border font-mono text-[10.5px] font-bold tracking-wide whitespace-nowrap select-all ${item.colorScheme.badgeBg} ${item.colorScheme.badgeText} ${item.colorScheme.badgeBorder}`}
                  >
                    {item.code}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-bold leading-snug text-slate-800 dark:text-slate-100">
                    {item.campus}
                  </p>
                  {item.note && (
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {item.note}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={item.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Mở Google Maps: ${item.address}`}
                className="group/map flex items-start justify-between gap-1.5 border-t border-slate-200/60 dark:border-slate-800 pt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                <span className="flex items-start gap-1.5 min-w-0">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500/80 dark:text-blue-400/80 group-hover/map:text-blue-600 dark:group-hover/map:text-blue-400"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 underline-offset-2 decoration-blue-400 group-hover/map:underline">
                    {item.address}
                  </span>
                </span>
                <ExternalLink
                  className="mt-0.5 h-3 w-3 shrink-0 text-slate-400 dark:text-slate-500 opacity-60 transition-opacity group-hover/map:text-blue-600 dark:group-hover/map:text-blue-400 group-hover/map:opacity-100"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
});

RoomCodeTable.displayName = "RoomCodeTable";
