export interface DailyPoint {
  date: string; // YYYY-MM-DD
  visits: number;
  hourly?: number[]; // 24-element array (00h-23h)
}

export interface HourlyChartBucket {
  hour: number;
  label: string;
  shortLabel: string;
  visits: number;
}

export interface HourlyPoint {
  hour: number; // 0-23
  visits: number;
}

export interface AnalyticsSummaryResponse {
  generatedAt: string;
  timezone: string;
  goatcounter: {
    siteUrl: string;
    startDate: string;
    totalAllTime: number;
    daily: DailyPoint[];
    todayDate: string;
    yesterdayDate: string;
    todayHourly: HourlyPoint[];
    yesterdayHourly: HourlyPoint[];
  };
}

export type TimeGranularity = "day" | "week" | "month" | "year";

export interface ChartBucket {
  key: string;
  label: string;
  fullLabel: string;
  visits: number;
  activeDays?: number;
  avgPerDay?: number;
}

export interface KpiSummary {
  totalAllTime: number;
  todayVisits: number;
  yesterdayVisits: number;
  dayDeltaPct: number | null;
  last7Days: number;
  prev7Days: number;
  weekDeltaPct: number | null;
  last30Days: number;
  prev30Days: number;
  monthDeltaPct: number | null;
  peakDay: DailyPoint | null;
  avgPerDay: number;
}

export const DEFAULT_ANALYTICS_PROXY_URL =
  "https://huflit-analytics-proxy.leutiendung-hht.workers.dev";

export function getAnalyticsApiUrl(
  baseUrl: string = process.env.NEXT_PUBLIC_ANALYTICS_PROXY_URL || DEFAULT_ANALYTICS_PROXY_URL,
  refresh = false
): string {
  const clean = (baseUrl || DEFAULT_ANALYTICS_PROXY_URL).trim().replace(/\/+$/, "");
  return refresh ? `${clean}/summary?refresh=1` : `${clean}/summary`;
}

function formatDayMonth(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  if (!month || !day) return isoDate;
  return `${day}/${month}`;
}

export function formatFullDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

function getMondayStartIso(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayOfWeek = date.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  date.setUTCDate(date.getUTCDate() + diffToMonday);
  return date.toISOString().slice(0, 10);
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

export function shiftIsoDate(isoDate: string, offsetDays: number): string {
  return addDaysIso(isoDate, offsetDays);
}

export function getHourlySeriesForDate(
  daily: DailyPoint[],
  targetDate: string
): HourlyChartBucket[] {
  const match = daily.find((item) => item.date === targetDate);
  const hourlyRaw = match?.hourly;
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    label: `${String(hour).padStart(2, "0")}:00`,
    shortLabel: `${String(hour).padStart(2, "0")}h`,
    visits: Array.isArray(hourlyRaw) ? Number(hourlyRaw[hour]) || 0 : 0,
  }));
}

export function aggregateByDay(daily: DailyPoint[], rangeDays: number): ChartBucket[] {
  if (daily.length === 0) return [];
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const slice = rangeDays > 0 ? sorted.slice(-rangeDays) : sorted;

  return slice.map((item) => ({
    key: item.date,
    label: formatDayMonth(item.date),
    fullLabel: formatFullDate(item.date),
    visits: item.visits,
  }));
}

export function aggregateByWeek(daily: DailyPoint[], rangeWeeks: number): ChartBucket[] {
  if (daily.length === 0) return [];
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const weekMap = new Map<string, { visits: number; activeDays: number }>();

  for (const item of sorted) {
    const monday = getMondayStartIso(item.date);
    const current = weekMap.get(monday) || { visits: 0, activeDays: 0 };
    current.visits += item.visits;
    if (item.visits > 0) current.activeDays += 1;
    weekMap.set(monday, current);
  }

  const allWeeks = Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monday, data]) => {
      const sunday = addDaysIso(monday, 6);
      return {
        key: monday,
        label: formatDayMonth(monday),
        fullLabel: `Tuần ${formatDayMonth(monday)} – ${formatFullDate(sunday)}`,
        visits: data.visits,
        activeDays: data.activeDays,
        avgPerDay: data.activeDays > 0 ? Math.round(data.visits / data.activeDays) : 0,
      };
    });

  return rangeWeeks > 0 ? allWeeks.slice(-rangeWeeks) : allWeeks;
}

export function aggregateByMonth(daily: DailyPoint[]): ChartBucket[] {
  if (daily.length === 0) return [];
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const monthMap = new Map<string, { visits: number; activeDays: number }>();

  for (const item of sorted) {
    const monthKey = item.date.slice(0, 7); // YYYY-MM
    const current = monthMap.get(monthKey) || { visits: 0, activeDays: 0 };
    current.visits += item.visits;
    if (item.visits > 0) current.activeDays += 1;
    monthMap.set(monthKey, current);
  }

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, data]) => {
      const [year, month] = monthKey.split("-");
      return {
        key: monthKey,
        label: `${month}/${year.slice(2)}`,
        fullLabel: `Tháng ${month}/${year}`,
        visits: data.visits,
        activeDays: data.activeDays,
        avgPerDay: data.activeDays > 0 ? Math.round(data.visits / data.activeDays) : 0,
      };
    });
}

export function aggregateByYear(daily: DailyPoint[]): ChartBucket[] {
  if (daily.length === 0) return [];
  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const yearMap = new Map<string, { visits: number; activeDays: number }>();

  for (const item of sorted) {
    const yearKey = item.date.slice(0, 4);
    const current = yearMap.get(yearKey) || { visits: 0, activeDays: 0 };
    current.visits += item.visits;
    if (item.visits > 0) current.activeDays += 1;
    yearMap.set(yearKey, current);
  }

  return Array.from(yearMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([yearKey, data]) => ({
      key: yearKey,
      label: yearKey,
      fullLabel: `Năm ${yearKey}`,
      visits: data.visits,
      activeDays: data.activeDays,
      avgPerDay: data.activeDays > 0 ? Math.round(data.visits / data.activeDays) : 0,
    }));
}

function calcDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function sumRange(items: DailyPoint[]): number {
  return items.reduce((sum, item) => sum + item.visits, 0);
}

export function computeKpiSummary(daily: DailyPoint[], totalAllTime: number): KpiSummary {
  if (daily.length === 0) {
    return {
      totalAllTime,
      todayVisits: 0,
      yesterdayVisits: 0,
      dayDeltaPct: null,
      last7Days: 0,
      prev7Days: 0,
      weekDeltaPct: null,
      last30Days: 0,
      prev30Days: 0,
      monthDeltaPct: null,
      peakDay: null,
      avgPerDay: 0,
    };
  }

  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const todayEntry = sorted[sorted.length - 1];
  const yesterdayEntry = sorted.length >= 2 ? sorted[sorted.length - 2] : null;

  const last7Slice = sorted.slice(-7);
  const prev7Slice = sorted.slice(-14, -7);
  const last30Slice = sorted.slice(-30);
  const prev30Slice = sorted.slice(-60, -30);

  const todayVisits = todayEntry.visits;
  const yesterdayVisits = yesterdayEntry?.visits ?? 0;
  const last7Days = sumRange(last7Slice);
  const prev7Days = sumRange(prev7Slice);
  const last30Days = sumRange(last30Slice);
  const prev30Days = sumRange(prev30Slice);

  const nonZeroDays = sorted.filter((d) => d.visits > 0);
  const totalFromDaily = sumRange(nonZeroDays);
  const avgPerDay = nonZeroDays.length > 0 ? Math.round(totalFromDaily / nonZeroDays.length) : 0;

  let peakDay: DailyPoint | null = null;
  for (const item of sorted) {
    if (!peakDay || item.visits > peakDay.visits) {
      peakDay = item;
    }
  }

  return {
    totalAllTime: totalAllTime || totalFromDaily,
    todayVisits,
    yesterdayVisits,
    dayDeltaPct: calcDeltaPct(todayVisits, yesterdayVisits),
    last7Days,
    prev7Days,
    weekDeltaPct: calcDeltaPct(last7Days, prev7Days),
    last30Days,
    prev30Days,
    monthDeltaPct: calcDeltaPct(last30Days, prev30Days),
    peakDay,
    avgPerDay,
  };
}

export function formatViNumber(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(value));
}

export function formatDeltaPct(delta: number | null): string {
  if (delta === null) return "—";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)}%`;
}
