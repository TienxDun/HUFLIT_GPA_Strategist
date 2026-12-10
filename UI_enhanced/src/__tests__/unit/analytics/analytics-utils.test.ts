import { describe, expect, it } from "vitest";
import {
  aggregateByDay,
  aggregateByMonth,
  aggregateByWeek,
  aggregateByYear,
  computeKpiSummary,
  formatDeltaPct,
  formatViNumber,
  getAnalyticsApiUrl,
  type DailyPoint,
} from "../../../lib/analytics-utils";

const SAMPLE_DAILY: DailyPoint[] = [
  { date: "2025-12-08", visits: 0 },
  { date: "2025-12-09", visits: 1473 },
  { date: "2025-12-10", visits: 1190 },
  { date: "2026-01-05", visits: 400 },
  { date: "2026-01-06", visits: 500 },
  { date: "2026-12-07", visits: 1502 },
  { date: "2026-12-08", visits: 1985 },
  { date: "2026-12-09", visits: 2228 },
  { date: "2026-12-10", visits: 1289 },
];

describe("analytics-utils", () => {
  it("builds summary URL cleanly", () => {
    expect(getAnalyticsApiUrl("https://worker.example.dev/")).toBe(
      "https://worker.example.dev/summary"
    );
    expect(getAnalyticsApiUrl("https://worker.example.dev", true)).toBe(
      "https://worker.example.dev/summary?refresh=1"
    );
  });

  it("aggregates daily data accurately", () => {
    const result = aggregateByDay(SAMPLE_DAILY, 3);
    expect(result).toHaveLength(3);
    expect(result[0]).toMatchObject({
      key: "2026-12-08",
      label: "08/12",
      fullLabel: "08/12/2026",
      visits: 1985,
    });
    expect(result[2]).toMatchObject({
      key: "2026-12-10",
      visits: 1289,
    });
  });

  it("aggregates weekly data grouped by Monday", () => {
    const result = aggregateByWeek(SAMPLE_DAILY, 10);
    const decWeek = result.find((w) => w.key === "2026-12-07");
    expect(decWeek).toBeDefined();
    expect(decWeek?.visits).toBe(1502 + 1985 + 2228 + 1289);
    expect(decWeek?.fullLabel).toBe("Tuần 07/12 – 13/12/2026");
  });

  it("aggregates monthly and yearly totals accurately", () => {
    const months = aggregateByMonth(SAMPLE_DAILY);
    expect(months.map((m) => m.key)).toEqual(["2025-12", "2026-01", "2026-12"]);
    expect(months[0]).toMatchObject({
      label: "12/25",
      fullLabel: "Tháng 12/2025",
      visits: 2663,
      activeDays: 2,
    });

    const years = aggregateByYear(SAMPLE_DAILY);
    expect(years).toHaveLength(2);
    expect(years[0]).toMatchObject({
      key: "2025",
      visits: 2663,
      activeDays: 2,
      avgPerDay: 1332,
    });
    expect(years[1]).toMatchObject({
      key: "2026",
      visits: 400 + 500 + 1502 + 1985 + 2228 + 1289,
    });
  });

  it("computes KPI summary with peak day and deltas", () => {
    const kpi = computeKpiSummary(SAMPLE_DAILY, 98280);
    expect(kpi.totalAllTime).toBe(98280);
    expect(kpi.todayVisits).toBe(1289);
    expect(kpi.yesterdayVisits).toBe(2228);
    expect(kpi.dayDeltaPct).toBe(-42.1);
    expect(kpi.peakDay).toEqual({ date: "2026-12-09", visits: 2228 });
    expect(kpi.avgPerDay).toBeGreaterThan(0);
  });

  it("handles empty inputs gracefully", () => {
    expect(aggregateByDay([], 30)).toEqual([]);
    expect(aggregateByWeek([], 12)).toEqual([]);
    expect(aggregateByMonth([])).toEqual([]);
    expect(aggregateByYear([])).toEqual([]);

    const emptyKpi = computeKpiSummary([], 0);
    expect(emptyKpi.todayVisits).toBe(0);
    expect(emptyKpi.dayDeltaPct).toBeNull();
    expect(emptyKpi.peakDay).toBeNull();
  });

  it("formats numbers and percentage deltas", () => {
    expect(formatViNumber(98280)).toContain("98");
    expect(formatDeltaPct(12.34)).toBe("+12.3%");
    expect(formatDeltaPct(-5.5)).toBe("-5.5%");
    expect(formatDeltaPct(null)).toBe("—");
  });
});
