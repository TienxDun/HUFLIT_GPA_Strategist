import React, { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Coffee } from "lucide-react";
import { SCHEDULE, SESSION_CONFIG } from "./scale-constants";

export const ScheduleTable = memo(() => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none overflow-hidden bg-white dark:bg-card gap-0 py-0 h-full flex flex-col">
      <CardHeader className="pt-4 pb-2 px-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-500/10 dark:bg-blue-500/15 p-1 rounded-lg">
              <Coffee className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={2} />
            </div>
            <div>
              <CardTitle className="text-[12px] text-slate-800 dark:text-slate-100 font-bold uppercase tracking-wider">
                Thời gian biểu Tiết học
              </CardTitle>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 pb-2 flex-1 flex flex-col">
        <div className="overflow-x-auto flex-1 [&>[data-slot=table-container]]:h-full">
          <Table className="h-full">
            <TableHeader className="bg-slate-50/80 dark:bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-b-slate-100 dark:border-b-slate-800">
                <TableHead className="h-7 w-[100px] text-center text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400 tracking-wider border-r border-slate-100/50 dark:border-slate-800">
                  Buổi
                </TableHead>
                <TableHead className="h-7 w-[80px] text-center text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400 tracking-wider">
                  Tiết
                </TableHead>
                <TableHead className="h-7 text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400 tracking-wider text-center">
                  Thời gian chi tiết
                </TableHead>
                <TableHead className="h-7 w-[100px] text-[10px] font-bold uppercase text-slate-400 dark:text-slate-400 tracking-wider text-center"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SCHEDULE.map((session) => (
                <React.Fragment key={session.session}>
                  {session.items.map((item, idx) => {
                    const config = SESSION_CONFIG[session.session];
                    return (
                      <TableRow
                        key={idx}
                        className={`group border-b-slate-100/50 dark:border-b-slate-800/60 ${item.break ? "bg-white/50 dark:bg-slate-800/35" : `${config.bg} hover:bg-white/80 dark:hover:bg-slate-800/40 transition-all duration-300`
                          }`}
                      >
                        {idx === 0 && (
                          <TableCell rowSpan={session.items.length} className={`border-r ${config.border} dark:border-r-slate-800 ${config.bg} dark:bg-slate-900/40 relative`}>
                            <div className="flex flex-col items-center justify-center gap-2 py-0.5">
                              <div className={`p-1.5 rounded-xl ${config.iconBg} shadow-sm dark:shadow-none border ${config.border}`}>
                                {React.cloneElement(session.icon as React.ReactElement<{ className?: string }>, {
                                  className: `h-3.5 w-3.5 ${config.iconColor}`
                                })}
                              </div>
                              <span className={`font-black text-[10px] uppercase tracking-[0.2em] vertical-text ${config.text}`}>
                                {session.session}
                              </span>
                            </div>
                          </TableCell>
                        )}

                        {item.break ? (
                          <TableCell colSpan={3} className="py-2.5">
                            <div className="flex items-center justify-center gap-3 px-4">
                              <div className={`h-[1px] flex-1 ${config.bg} dark:bg-slate-700/60 opacity-60 rounded-full`}></div>
                              <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${config.text}`}>
                                <div className={`p-1 rounded-lg ${config.iconBg} shadow-inner dark:shadow-none`}>
                                  <Coffee className="h-3 w-3" strokeWidth={3} />
                                </div>
                                {item.break}
                                <span className="opacity-60 dark:opacity-80 dark:text-slate-300 font-mono text-[11px] font-medium">({item.time})</span>
                              </div>
                              <div className={`h-[1px] flex-1 ${config.bg} dark:bg-slate-700/60 opacity-60 rounded-full`}></div>
                            </div>
                          </TableCell>
                        ) : (
                          <>
                            <TableCell className="text-center py-1.5">
                              <span className={`inline-flex items-center justify-center w-7 h-7 rounded-xl ${config.iconBg} ${config.text} font-black text-[12px] border ${config.border} shadow-sm dark:shadow-none group-hover:scale-110 transition-all duration-300`}>
                                {item.period}
                              </span>
                            </TableCell>
                            <TableCell className="py-1.5">
                              <div className="flex items-center justify-center gap-2.5">
                                <span className={`font-mono text-[12px] ${config.text} dark:text-slate-200 font-bold tabular-nums bg-white dark:bg-slate-800/75 px-2 py-0.5 rounded-lg border ${config.border} dark:border-slate-700/80 shadow-sm dark:shadow-none`}>{item.start}</span>
                                <span className={`${config.text} dark:text-slate-500 opacity-30 dark:opacity-100 text-[10px] font-black`}>→</span>
                                <span className={`font-mono text-[12px] ${config.text} dark:text-slate-200 font-bold tabular-nums bg-white dark:bg-slate-800/75 px-2 py-0.5 rounded-lg border ${config.border} dark:border-slate-700/80 shadow-sm dark:shadow-none`}>{item.end}</span>
                              </div>
                            </TableCell>
                            <TableCell className="py-1.5 text-center">
                              <div className={`inline-block w-2 h-2 rounded-full ${config.iconBg} border ${config.border} group-hover:scale-125 transition-all duration-300 shadow-sm dark:shadow-none`}></div>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    );
                  })}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
});

ScheduleTable.displayName = "ScheduleTable";
