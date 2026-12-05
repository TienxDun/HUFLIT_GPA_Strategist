import React, { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Building2, Info, ExternalLink, CalendarRange, Dumbbell } from "lucide-react";
import { PE_FACILITY, ROOM_CODES } from "./scale-constants";

export const RoomCodeTable = memo(() => {
  return (
    <Card className="border-slate-200 shadow-sm overflow-hidden bg-white gap-0 py-0">
      {/* Header */}
      <CardHeader className="pt-3.5 pb-2.5 px-3 sm:px-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2 min-w-0">
          <div className="bg-blue-500/10 p-1 rounded-lg flex-shrink-0">
            <Building2 className="h-3.5 w-3.5 text-blue-600" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-[11px] sm:text-[12px] text-slate-800 font-bold uppercase tracking-wider truncate">
              Ký hiệu Phòng học &amp; Cơ sở
            </CardTitle>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-slate-400">
              <CalendarRange className="h-3 w-3" aria-hidden="true" />
              Cập nhật 15/09/2025 · 4 cơ sở
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Danh sách cơ sở: thẻ gọn có nút Maps trên mobile, bảng 3 cột trên desktop */}
        <ul className="p-3 space-y-2.5 sm:p-0 sm:space-y-0 sm:divide-y sm:divide-slate-100">
          {ROOM_CODES.map((item) => (
            <li
              key={item.code}
              className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3 space-y-2.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:space-y-0 sm:px-4 sm:py-2.5 sm:grid sm:grid-cols-[96px_minmax(0,1.05fr)_minmax(0,1.35fr)] sm:items-start sm:gap-3 sm:transition-colors sm:hover:bg-slate-50/70"
            >
              <div className="flex items-start justify-between gap-2 sm:contents">
                <div className="min-w-0">
                  <p className="text-[13px] sm:text-[12.5px] font-bold leading-tight text-slate-800">
                    {item.campus}
                  </p>
                  {item.note && (
                    <p className="mt-0.5 text-[11px] sm:text-[10.5px] leading-snug text-slate-500">
                      {item.note}
                    </p>
                  )}
                </div>

                <span
                  className={`inline-flex h-7 px-2.5 flex-shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-bold tracking-wide whitespace-nowrap select-all sm:order-first sm:h-8 sm:w-[96px] sm:px-0 ${item.colorScheme.badgeBg} ${item.colorScheme.badgeText} ${item.colorScheme.badgeBorder}`}
                >
                  {item.code}
                </span>
              </div>

              <a
                href={item.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Mở Google Maps: ${item.address}`}
                className="group/map flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-2.5 py-2 text-[11.5px] font-medium leading-snug text-slate-600 transition-all duration-150 hover:border-blue-200 hover:text-blue-600 active:scale-[0.99] sm:justify-start sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:text-[11px] sm:font-normal sm:text-slate-500 sm:active:scale-100"
              >
                <span className="flex items-start gap-1.5 min-w-0">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-blue-500 sm:mt-0 sm:text-slate-400 sm:transition-colors sm:group-hover/map:text-blue-500"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 underline-offset-2 decoration-blue-400 group-hover/map:underline">
                    {item.address}
                  </span>
                </span>
                <ExternalLink
                  className="h-3.5 w-3.5 flex-shrink-0 text-blue-500/70 transition-opacity group-hover/map:opacity-100 sm:ml-auto sm:h-3 sm:w-3 sm:text-slate-400 sm:opacity-40"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>

        {/* Cơ sở Giáo dục thể chất */}
        <div className="border-t border-slate-100 bg-slate-50/60 px-3 py-3 sm:px-4 sm:py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="grid h-5 w-5 flex-shrink-0 place-items-center rounded-md bg-emerald-500/10">
              <Dumbbell className="h-3 w-3 text-emerald-600" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="text-[10.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Cơ sở học Giáo dục thể chất
            </span>
          </div>

          <dl className="mt-2.5 space-y-3 text-[11px] leading-snug sm:mt-2 sm:space-y-2">
            <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] sm:items-start sm:gap-3">
              <dt className="text-[11px] font-semibold text-slate-500">Phòng GDTC</dt>
              <dd className="flex flex-wrap gap-1.5">
                {PE_FACILITY.rooms.map((room) => (
                  <span
                    key={room}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10.5px] font-semibold text-slate-700"
                  >
                    {room}
                  </span>
                ))}
              </dd>
            </div>

            <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] sm:items-start sm:gap-3">
              <dt className="text-[11px] font-semibold text-slate-500">Sân</dt>
              <dd className="flex flex-wrap gap-1.5">
                {PE_FACILITY.grounds.map((ground) => (
                  <span
                    key={ground.code}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] text-slate-600"
                  >
                    <span className="font-mono font-bold text-slate-800">{ground.code}</span>
                    <span className="text-slate-300">·</span>
                    <span>{ground.label}</span>
                  </span>
                ))}
              </dd>
            </div>

            <div className="space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-[84px_minmax(0,1fr)] sm:items-center sm:gap-3">
              <dt className="text-[11px] font-semibold text-slate-500">Hồ bơi</dt>
              <dd>
                <a
                  href={PE_FACILITY.pool.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Mở Google Maps: ${PE_FACILITY.pool.label}, ${PE_FACILITY.pool.address}`}
                  className="inline-flex w-full sm:w-auto items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[11px] text-slate-600 transition-all duration-150 hover:border-blue-200 hover:text-blue-600 active:scale-[0.99] sm:border-0 sm:bg-transparent sm:p-0 sm:justify-start sm:active:scale-100"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-slate-800 shrink-0">
                      {PE_FACILITY.pool.code}
                    </span>
                    <span className="truncate font-semibold underline decoration-slate-300 underline-offset-2 hover:decoration-blue-400">
                      {PE_FACILITY.pool.label}, {PE_FACILITY.pool.address}
                    </span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-500/70 sm:h-3 sm:w-3 sm:text-slate-400" aria-hidden="true" />
                </a>
              </dd>
            </div>
          </dl>
        </div>

        {/* Tip */}
        <div className="flex items-start gap-2 border-t border-blue-100/80 bg-blue-50/50 px-3.5 py-3 text-[10.5px] leading-relaxed text-slate-600 sm:px-4">
          <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-blue-500" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-800">Ghi nhớ nhanh:</strong> chữ cái đầu
            của mã phòng trên TKB là ký hiệu cơ sở (ví dụ: phòng{" "}
            <code className="rounded border border-slate-200 bg-white px-1 py-px font-mono text-[10px] font-bold text-emerald-600">
              HA1006
            </code>{" "}
            tại CS Hóc Môn).
          </span>
        </div>
      </CardContent>
    </Card>
  );
});

RoomCodeTable.displayName = "RoomCodeTable";
