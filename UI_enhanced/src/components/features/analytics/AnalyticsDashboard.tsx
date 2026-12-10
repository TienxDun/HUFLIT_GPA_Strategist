"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useTheme } from "@/components/providers/ThemeProvider";
import {
  aggregateByDay,
  aggregateByMonth,
  aggregateByWeek,
  aggregateByYear,
  computeKpiSummary,
  formatDeltaPct,
  formatFullDate,
  formatViNumber,
  getAnalyticsApiUrl,
  getHourlySeriesForDate,
  shiftIsoDate,
  type AnalyticsSummaryResponse,
  type ChartBucket,
  type TimeGranularity,
} from "@/lib/analytics-utils";
import { cn } from "@/lib/utils";

const GRANULARITY_TABS: { key: TimeGranularity; label: string }[] = [
  { key: "day", label: "Ngày" },
  { key: "week", label: "Tuần" },
  { key: "month", label: "Tháng" },
  { key: "year", label: "Năm" },
];

const DAY_RANGES = [
  { value: 14, label: "14 ngày" },
  { value: 30, label: "30 ngày" },
  { value: 90, label: "90 ngày" },
];

const WEEK_RANGES = [
  { value: 12, label: "12 tuần" },
  { value: 26, label: "26 tuần" },
  { value: 0, label: "Tất cả" },
];

interface TooltipPayloadItem {
  payload?: ChartBucket;
}

function MainChartTooltip({
  active,
  payload,
  isDark,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  isDark: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const bucket = payload[0]?.payload;
  if (!bucket) return null;

  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2.5 text-xs shadow-lg backdrop-blur-md",
        isDark
          ? "border-slate-700 bg-slate-900/95 text-slate-100"
          : "border-slate-200 bg-white/95 text-slate-800"
      )}
    >
      <p className="font-bold text-slate-900 dark:text-slate-100 mb-1.5">
        {bucket.fullLabel}
      </p>
      <div className="space-y-1 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
            Lượt truy cập
          </span>
          <span className="font-bold text-blue-600 dark:text-blue-400">
            {formatViNumber(bucket.visits)} lượt
          </span>
        </div>

        {typeof bucket.avgPerDay === "number" && bucket.avgPerDay > 0 && (
          <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span>TB / ngày ({bucket.activeDays} ngày)</span>
            <span className="font-semibold">{formatViNumber(bucket.avgPerDay)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function HourlyChartTooltip({
  active,
  payload,
  isDark,
}: {
  active?: boolean;
  payload?: Array<{ payload?: { label: string; visits: number } }>;
  isDark: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div
      className={cn(
        "rounded-lg border px-2.5 py-1.5 text-xs shadow-md",
        isDark
          ? "border-slate-700 bg-slate-900/95 text-slate-100"
          : "border-slate-200 bg-white/95 text-slate-800"
      )}
    >
      <span className="font-semibold">{item.label}</span>
      <span className="mx-1.5 text-slate-400">·</span>
      <span className="font-bold text-blue-600 dark:text-blue-400 tabular-nums">
        {formatViNumber(item.visits)} lượt
      </span>
    </div>
  );
}

function DeltaBadge({ delta, label }: { delta: number | null; label: string }) {
  if (delta === null) {
    return (
      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
        {label}
      </span>
    );
  }

  const isPositive = delta >= 0;
  return (
    <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
          isPositive
            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
            : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
        )}
      >
        {isPositive ? (
          <ArrowUpRight className="h-3 w-3" />
        ) : (
          <ArrowDownRight className="h-3 w-3" />
        )}
        {formatDeltaPct(delta)}
      </span>
      <span className="text-[11px] text-slate-500 dark:text-slate-400">{label}</span>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-3.5 sm:space-y-5 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 sm:h-28 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3 sm:p-4"
          >
            <div className="h-3 w-20 sm:w-24 rounded bg-slate-200 dark:bg-slate-800 mb-2.5 sm:mb-3" />
            <div className="h-6 sm:h-7 w-24 sm:w-28 rounded bg-slate-200 dark:bg-slate-800 mb-2 sm:mb-2.5" />
            <div className="h-3 w-24 sm:w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>
      <div className="h-[340px] sm:h-[380px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-4 sm:p-5" />
      <div className="h-[260px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-4 sm:p-5" />
    </div>
  );
}

export function AnalyticsDashboard() {
  const { resolvedTheme, mounted } = useTheme();
  const isDark = mounted && resolvedTheme === "dark";

  const [isChartReady, setIsChartReady] = useState(false);
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [granularity, setGranularity] = useState<TimeGranularity>("day");
  const [dayRange, setDayRange] = useState<number>(30);
  const [weekRange, setWeekRange] = useState<number>(12);
  const [selectedHourlyDate, setSelectedHourlyDate] = useState<string>("");

  useEffect(() => {
    setIsChartReady(true);
  }, []);

  const loadSummary = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch(getAnalyticsApiUrl(undefined, forceRefresh), {
        cache: forceRefresh ? "no-store" : "default",
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json: AnalyticsSummaryResponse = await response.json();
      setData(json);
      setSelectedHourlyDate((prev) => prev || json.goatcounter.yesterdayDate);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Không thể tải dữ liệu thống kê (${err.message}).`
          : "Không thể tải dữ liệu thống kê."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSummary(false);
  }, [loadSummary]);

  const kpi = useMemo(() => {
    if (!data) return null;
    return computeKpiSummary(data.goatcounter.daily, data.goatcounter.totalAllTime);
  }, [data]);

  const mainBuckets = useMemo(() => {
    if (!data) return [];
    const gcDaily = data.goatcounter.daily;

    switch (granularity) {
      case "day":
        return aggregateByDay(gcDaily, dayRange);
      case "week":
        return aggregateByWeek(gcDaily, weekRange);
      case "month":
        return aggregateByMonth(gcDaily);
      case "year":
        return aggregateByYear(gcDaily);
    }
  }, [data, granularity, dayRange, weekRange]);

  const effectiveHourlyDate = useMemo(() => {
    if (!data) return "";
    const min = data.goatcounter.startDate;
    const max = data.goatcounter.todayDate;
    const candidate = selectedHourlyDate || data.goatcounter.yesterdayDate;
    if (candidate < min) return min;
    if (candidate > max) return max;
    return candidate;
  }, [data, selectedHourlyDate]);

  const hourlyData = useMemo(() => {
    if (!data || !effectiveHourlyDate) return [];
    const dayMatch = data.goatcounter.daily.find((d) => d.date === effectiveHourlyDate);
    if (dayMatch?.hourly) {
      return getHourlySeriesForDate(data.goatcounter.daily, effectiveHourlyDate);
    }

    const fallback =
      effectiveHourlyDate === data.goatcounter.todayDate
        ? data.goatcounter.todayHourly
        : effectiveHourlyDate === data.goatcounter.yesterdayDate
          ? data.goatcounter.yesterdayHourly
          : [];

    if (fallback.length > 0) {
      return fallback.map((h) => ({
        hour: h.hour,
        label: `${String(h.hour).padStart(2, "0")}:00`,
        shortLabel: `${String(h.hour).padStart(2, "0")}h`,
        visits: h.visits,
      }));
    }

    return getHourlySeriesForDate(data.goatcounter.daily, effectiveHourlyDate);
  }, [data, effectiveHourlyDate]);

  const hourlySummary = useMemo(() => {
    if (hourlyData.length === 0) return { total: 0, peak: null as { label: string; visits: number } | null };
    let total = 0;
    let peak: { label: string; visits: number } | null = null;
    for (const item of hourlyData) {
      total += item.visits;
      if (!peak || item.visits > peak.visits) {
        peak = { label: item.label, visits: item.visits };
      }
    }
    return { total, peak: peak && peak.visits > 0 ? peak : null };
  }, [hourlyData]);

  const generatedTimeText = useMemo(() => {
    if (!data?.generatedAt) return "";
    try {
      return new Date(data.generatedAt).toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return data.generatedAt;
    }
  }, [data]);

  const axisStroke = isDark ? "#334155" : "#e2e8f0";
  const gridStroke = isDark ? "#1e293b" : "#f1f5f9";
  const tickColor = isDark ? "#94a3b8" : "#64748b";
  const primaryBlue = isDark ? "#60a5fa" : "#2563eb";

  return (
    <div className="min-h-dvh bg-slate-50/70 dark:bg-background text-slate-900 dark:text-foreground">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-9 space-y-3.5 sm:space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 min-h-9 px-2 -ml-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">Trang chủ</span>
            <span className="hidden sm:inline">Quay lại HUFLIT GPA Strategist</span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadSummary(true)}
              disabled={refreshing || loading}
              aria-label="Làm mới dữ liệu"
              className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 sm:min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-card px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
              <span className="hidden sm:inline">
                {refreshing ? "Đang làm mới..." : "Làm mới"}
              </span>
            </button>

            <a
              href={data?.goatcounter.siteUrl || "https://tienxdun.goatcounter.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-9 rounded-xl border border-blue-200/80 dark:border-blue-500/30 bg-blue-50/80 dark:bg-blue-500/15 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/80 dark:hover:bg-blue-500/25 transition-colors"
            >
              <span className="sm:hidden">GoatCounter</span>
              <span className="hidden sm:inline">GoatCounter gốc</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Page Hero */}
        <header className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-4 sm:p-6 shadow-xs dark:shadow-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            <div className="space-y-1 sm:space-y-1.5">
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight leading-snug text-slate-900 dark:text-slate-100">
                Lưu lượng truy cập HUFLIT GPA Strategist
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Theo dõi lượt truy cập thực tế theo ngày, tuần, tháng, năm và khung giờ sử dụng (múi giờ UTC+7).
              </p>
            </div>

            {data && (
              <div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1 md:flex-col md:items-end md:gap-1 text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  Dữ liệu từ {formatFullDate(data.goatcounter.startDate)}
                </span>
                {generatedTimeText && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    Cập nhật: {generatedTimeText}
                  </span>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Error state */}
        {error && !loading && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-rose-800 dark:text-rose-300">
                Không tải được dữ liệu thống kê
              </p>
              <p className="text-xs text-rose-700/90 dark:text-rose-200/80">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => loadSummary(true)}
              className="rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700 transition-colors cursor-pointer shrink-0"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* Main Content */}
        {loading && !data ? (
          <DashboardSkeleton />
        ) : (
          data &&
          kpi && (
            <div className="space-y-3.5 sm:space-y-5">
              {/* 4 KPI Cards */}
              <section
                aria-label="Chỉ số tổng quan"
                className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5"
              >
                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3 sm:p-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="truncate">Tổng lượt truy cập</span>
                    <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatViNumber(kpi.totalAllTime)}
                  </p>
                  <p className="mt-1.5 sm:mt-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    TB <strong className="text-slate-700 dark:text-slate-200">{formatViNumber(kpi.avgPerDay)}</strong> lượt/ngày
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3 sm:p-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="truncate">Hôm nay ({formatFullDate(data.goatcounter.todayDate).slice(0, 5)})</span>
                    <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatViNumber(kpi.todayVisits)}
                  </p>
                  <div className="mt-1.5 sm:mt-2">
                    <DeltaBadge
                      delta={kpi.dayDeltaPct}
                      label={`vs hôm qua (${formatViNumber(kpi.yesterdayVisits)})`}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3 sm:p-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="truncate">7 ngày gần nhất</span>
                    <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatViNumber(kpi.last7Days)}
                  </p>
                  <div className="mt-1.5 sm:mt-2">
                    <DeltaBadge delta={kpi.weekDeltaPct} label="vs 7 ngày trước" />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3 sm:p-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="truncate">30 ngày gần nhất</span>
                    <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  </div>
                  <p className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatViNumber(kpi.last30Days)}
                  </p>
                  <div className="mt-1.5 sm:mt-2">
                    {kpi.peakDay ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        Đỉnh:{" "}
                        <strong className="text-slate-700 dark:text-slate-200">
                          {formatViNumber(kpi.peakDay.visits)}
                        </strong>{" "}
                        ({formatFullDate(kpi.peakDay.date).slice(0, 5)})
                      </span>
                    ) : (
                      <DeltaBadge delta={kpi.monthDeltaPct} label="vs 30 ngày trước" />
                    )}
                  </div>
                </div>
              </section>

              {/* Main Time-Series Chart */}
              <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3.5 sm:p-6 shadow-xs dark:shadow-none space-y-3 sm:space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                      Biểu đồ xu hướng truy cập
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {granularity === "day" && `Hiển thị ${mainBuckets.length} ngày gần nhất`}
                      {granularity === "week" && `Hiển thị ${mainBuckets.length} tuần (Thứ 2 – Chủ nhật)`}
                      {granularity === "month" &&
                        `Tổng hợp theo tháng từ ${formatFullDate(data.goatcounter.startDate).slice(3)}`}
                      {granularity === "year" && `Tổng hợp theo năm`}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full md:w-auto">
                    {/* Granularity Switch */}
                    <div
                      role="tablist"
                      aria-label="Chọn chu kỳ thống kê"
                      className="grid grid-cols-4 w-full sm:w-auto sm:inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/70 p-1 sm:p-0.5"
                    >
                      {GRANULARITY_TABS.map((tab) => {
                        const active = granularity === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setGranularity(tab.key)}
                            className={cn(
                              "flex items-center justify-center min-h-9 sm:min-h-0 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                              active
                                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs"
                                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                            )}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Range Sub-filter */}
                    {granularity === "day" && (
                      <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-1 sm:p-0.5">
                        {DAY_RANGES.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setDayRange(opt.value)}
                            className={cn(
                              "flex items-center justify-center min-h-9 sm:min-h-0 px-2.5 py-1 rounded-lg text-xs sm:text-[11px] font-semibold transition-colors cursor-pointer",
                              dayRange === opt.value
                                ? "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
                                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {granularity === "week" && (
                      <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-1 sm:p-0.5">
                        {WEEK_RANGES.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setWeekRange(opt.value)}
                            className={cn(
                              "flex items-center justify-center min-h-9 sm:min-h-0 px-2.5 py-1 rounded-lg text-xs sm:text-[11px] font-semibold transition-colors cursor-pointer",
                              weekRange === opt.value
                                ? "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300"
                                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Legend */}
                <div className="hidden sm:flex flex-wrap items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    GoatCounter Visits (lịch sử đầy đủ)
                  </span>
                </div>

                {/* Recharts Container */}
                <div className="h-[240px] sm:h-[330px] w-full">
                  {isChartReady && (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                      {granularity === "day" || granularity === "week" ? (
                        <AreaChart
                          data={mainBuckets}
                          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="gcAreaFill" x1="0" y1="0" x2="0" y2="1">
                              <stop
                                offset="0%"
                                stopColor={primaryBlue}
                                stopOpacity={isDark ? 0.32 : 0.24}
                              />
                              <stop offset="95%" stopColor={primaryBlue} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                          <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fontWeight: 600, fill: tickColor }}
                            axisLine={{ stroke: axisStroke }}
                            tickLine={false}
                            minTickGap={18}
                          />
                          <YAxis
                            width={36}
                            tick={{ fontSize: 11, fontWeight: 600, fill: tickColor }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val: number) =>
                              val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val)
                            }
                          />
                          <Tooltip content={<MainChartTooltip isDark={isDark} />} />
                          <Area
                            type="monotone"
                            dataKey="visits"
                            stroke={primaryBlue}
                            strokeWidth={2.5}
                            fill="url(#gcAreaFill)"
                            activeDot={{ r: 5 }}
                          />
                        </AreaChart>
                      ) : (
                        <BarChart
                          data={mainBuckets}
                          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                          <XAxis
                            dataKey="label"
                            tick={{ fontSize: 11, fontWeight: 600, fill: tickColor }}
                            axisLine={{ stroke: axisStroke }}
                            tickLine={false}
                          />
                          <YAxis
                            width={36}
                            tick={{ fontSize: 11, fontWeight: 600, fill: tickColor }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val: number) =>
                              val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val)
                            }
                          />
                          <Tooltip content={<MainChartTooltip isDark={isDark} />} />
                          <Bar
                            dataKey="visits"
                            fill={primaryBlue}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={56}
                          />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  )}
                </div>
              </section>

              {/* Hourly Rhythm Chart */}
              <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card p-3.5 sm:p-6 shadow-xs dark:shadow-none space-y-3 sm:space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
                      Nhịp truy cập theo giờ trong ngày
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-slate-100/90 dark:bg-slate-800/80 px-2 py-0.5 text-slate-600 dark:text-slate-300">
                        Tổng{" "}
                        <strong className="font-bold text-slate-900 dark:text-slate-100">
                          {formatViNumber(hourlySummary.total)}
                        </strong>{" "}
                        lượt
                      </span>
                      {hourlySummary.peak && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-blue-50 dark:bg-blue-500/15 px-2 py-0.5 text-blue-700 dark:text-blue-300">
                          Cao điểm{" "}
                          <strong className="font-bold">{hourlySummary.peak.label}</strong> (
                          {formatViNumber(hourlySummary.peak.visits)} lượt)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto">
                    <div className="grid grid-cols-2 w-full sm:w-auto sm:inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/70 p-1 sm:p-0.5">
                      <button
                        type="button"
                        onClick={() => setSelectedHourlyDate(data.goatcounter.yesterdayDate)}
                        className={cn(
                          "flex items-center justify-center min-h-9 sm:min-h-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                          effectiveHourlyDate === data.goatcounter.yesterdayDate
                            ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        )}
                      >
                        Hôm qua
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedHourlyDate(data.goatcounter.todayDate)}
                        className={cn(
                          "flex items-center justify-center min-h-9 sm:min-h-0 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                          effectiveHourlyDate === data.goatcounter.todayDate
                            ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        )}
                      >
                        Hôm nay
                      </button>
                    </div>

                    <div className="flex items-center justify-between w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-1 sm:p-0.5 gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedHourlyDate(shiftIsoDate(effectiveHourlyDate, -1))
                        }
                        disabled={effectiveHourlyDate <= data.goatcounter.startDate}
                        aria-label="Ngày trước"
                        title="Ngày trước"
                        className="inline-flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <div className="relative flex-1 sm:flex-initial min-h-9 sm:min-h-7 flex items-center justify-center px-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 mr-1.5 shrink-0" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                          {formatFullDate(effectiveHourlyDate)}
                        </span>
                        <input
                          type="date"
                          aria-label="Chọn ngày xem theo giờ"
                          min={data.goatcounter.startDate}
                          max={data.goatcounter.todayDate}
                          value={effectiveHourlyDate}
                          onChange={(e) => {
                            if (e.target.value) setSelectedHourlyDate(e.target.value);
                          }}
                          onClick={(e) => {
                            try {
                              e.currentTarget.showPicker?.();
                            } catch {
                              // Ignore if browser restricts programmatic picker
                            }
                          }}
                          className="absolute inset-0 h-full w-full opacity-0 cursor-pointer text-base"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedHourlyDate(shiftIsoDate(effectiveHourlyDate, 1))
                        }
                        disabled={effectiveHourlyDate >= data.goatcounter.todayDate}
                        aria-label="Ngày tiếp theo"
                        title="Ngày tiếp theo"
                        className="inline-flex h-9 w-9 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="h-[210px] sm:h-[220px] w-full">
                  {isChartReady && (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={200}>
                      <BarChart
                        data={hourlyData}
                        margin={{ top: 8, right: 6, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                        <XAxis
                          dataKey="shortLabel"
                          tick={{ fontSize: 10, fontWeight: 600, fill: tickColor }}
                          axisLine={{ stroke: axisStroke }}
                          tickLine={false}
                          interval={2}
                        />
                        <YAxis
                          width={32}
                          tick={{ fontSize: 10, fontWeight: 600, fill: tickColor }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip content={<HourlyChartTooltip isDark={isDark} />} />
                        <Bar
                          dataKey="visits"
                          fill={primaryBlue}
                          radius={[4, 4, 0, 0]}
                          maxBarSize={24}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </section>
            </div>
          )
        )}
      </div>
    </div>
  );
}
