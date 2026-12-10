import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/features/analytics/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Thống kê lưu lượng truy cập",
  description:
    "Bảng điều khiển thống kê lưu lượng truy cập theo ngày, tuần, tháng, năm của HUFLIT GPA Strategist.",
};

export default function AnalyticsPage() {
  return <AnalyticsDashboard />;
}
