import {
  Award,
  Briefcase,
  Building2,
  GraduationCap,
  Headset,
  HeartHandshake,
  Landmark,
  type LucideIcon,
} from "lucide-react";

import { type HandbookCategoryKey } from "@/constants/handbook";

export const HANDBOOK_CATEGORY_UI: Record<
  HandbookCategoryKey,
  {
    icon: LucideIcon;
    iconClass: string;
    groupDotClass: string;
    openBorderClass: string;
    groupTitle: string;
    groupSubtitle: string;
  }
> = {
  academic: {
    icon: GraduationCap,
    iconClass: "bg-blue-50 text-blue-600 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/25",
    groupDotClass: "bg-blue-600 dark:bg-blue-400",
    openBorderClass: "border-blue-200/90 dark:border-blue-500/35 shadow-[0_12px_28px_-18px_rgba(37,99,235,0.45)] dark:shadow-none",
    groupTitle: "Học vụ & Quy chế",
    groupSubtitle: "Quy chế tín chỉ, thi cử, rèn luyện & lộ trình",
  },
  scholarship: {
    icon: Award,
    iconClass: "bg-amber-50 text-amber-600 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25",
    groupDotClass: "bg-amber-500 dark:bg-amber-400",
    openBorderClass: "border-amber-200/90 dark:border-amber-500/35 shadow-[0_12px_28px_-18px_rgba(245,158,11,0.35)] dark:shadow-none",
    groupTitle: "Học bổng & Học phí",
    groupSubtitle: "Quỹ 60 tỷ, vay học phí 0% & gia hạn học phí",
  },
  campus: {
    icon: Building2,
    iconClass: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25",
    groupDotClass: "bg-emerald-600 dark:bg-emerald-400",
    openBorderClass: "border-emerald-200/90 dark:border-emerald-500/35 shadow-[0_12px_28px_-18px_rgba(16,185,129,0.35)] dark:shadow-none",
    groupTitle: "Cơ sở & Phòng học",
    groupSubtitle: "Địa chỉ 4 cơ sở & sơ đồ từng tầng/phòng học",
  },
  services: {
    icon: Headset,
    iconClass: "bg-indigo-50 text-indigo-600 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/25",
    groupDotClass: "bg-indigo-600 dark:bg-indigo-400",
    openBorderClass: "border-indigo-200/90 dark:border-indigo-500/35 shadow-[0_12px_28px_-18px_rgba(99,102,241,0.35)] dark:shadow-none",
    groupTitle: "Liên hệ & Thủ tục",
    groupSubtitle: "Hotline 13 phòng/khoa, Portal & BHYT/BHTN",
  },
  life: {
    icon: HeartHandshake,
    iconClass: "bg-rose-50 text-rose-600 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/25",
    groupDotClass: "bg-rose-500 dark:bg-rose-400",
    openBorderClass: "border-rose-200/90 dark:border-rose-500/35 shadow-[0_12px_28px_-18px_rgba(244,63,94,0.3)] dark:shadow-none",
    groupTitle: "Đời sống & Tiện ích",
    groupSubtitle: "Bãi gửi xe, nhà trọ, tư vấn tâm lý, CLB & nội quy",
  },
  career: {
    icon: Briefcase,
    iconClass: "bg-sky-50 text-sky-600 ring-sky-100 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/25",
    groupDotClass: "bg-sky-600 dark:bg-sky-400",
    openBorderClass: "border-sky-200/90 dark:border-sky-500/35 shadow-[0_12px_28px_-18px_rgba(14,165,233,0.35)] dark:shadow-none",
    groupTitle: "Nghề nghiệp & Quốc tế",
    groupSubtitle: "CareerHub AI, Mentoring, du học trao đổi & Alumni",
  },
  about: {
    icon: Landmark,
    iconClass: "bg-slate-100 text-slate-600 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
    groupDotClass: "bg-slate-500 dark:bg-slate-400",
    openBorderClass: "border-slate-300/90 dark:border-slate-600 shadow-[0_12px_28px_-18px_rgba(100,116,139,0.28)] dark:shadow-none",
    groupTitle: "Về HUFLIT & Đào tạo",
    groupSubtitle: "Hành trình 34 năm, sứ mạng, TARI TESOL & Sau ĐH",
  },
};
