"use client";

import { Building2, ExternalLink, Globe, School, Sparkles, Users, type LucideIcon } from "lucide-react";

import { type FanpageItem } from "@/lib/api/news";
import { cn } from "@/lib/utils";

import { MetaBadge } from "./CardMeta";
import { FANPAGE_CATEGORIES, FANPAGE_THUMBNAILS } from "./news-constants";
import { type FanpageCategory } from "./news-types";
import { getFanpageAvatarUrl, openExternalUrl, openOnKeyboard } from "./news-utils";

export const FANPAGE_CATEGORY_UI: Record<
  FanpageCategory,
  {
    icon: LucideIcon;
    iconClass: string;
    subtitle: string;
    groupLabel: string;
  }
> = {
  school: {
    icon: School,
    iconClass: "bg-blue-50 text-blue-600 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/25",
    groupLabel: "Kênh chính thức của Trường",
    subtitle: "Cổng thông tin, hỗ trợ sinh viên, việc làm & cựu sinh viên HUFLIT",
  },
  faculty: {
    icon: Building2,
    iconClass: "bg-emerald-50 text-emerald-600 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25",
    groupLabel: "Các Khoa & Ngành đào tạo",
    subtitle: "Văn phòng Khoa, bộ môn và trang thông tin chuyên ngành",
  },
  union: {
    icon: Users,
    iconClass: "bg-purple-50 text-purple-600 ring-purple-100 dark:bg-purple-500/15 dark:text-purple-300 dark:ring-purple-500/25",
    groupLabel: "Đoàn Thanh niên – Hội Sinh viên",
    subtitle: "Đoàn trường, Hội Sinh viên và Đoàn – Hội các Khoa",
  },
  club: {
    icon: Sparkles,
    iconClass: "bg-pink-50 text-pink-600 ring-pink-100 dark:bg-pink-500/15 dark:text-pink-300 dark:ring-pink-500/25",
    groupLabel: "Câu lạc bộ & Đội nhóm",
    subtitle: "CLB học thuật, nghệ thuật, thể thao, truyền thông & tình nguyện",
  },
  other: {
    icon: Globe,
    iconClass: "bg-slate-100 text-slate-600 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
    groupLabel: "Cộng đồng & Kênh khác",
    subtitle: "Dự án sinh viên, chiến dịch tình nguyện & cộng đồng HUFLIT-ers",
  },
};

export const FANPAGE_PRIORITY_ORDER: FanpageCategory[] = [
  "school",
  "union",
  "faculty",
  "club",
  "other",
];

export function FanpageCard({
  page,
  variant = "standalone",
  showCategoryBadges = true,
  displayCategory,
}: {
  page: FanpageItem;
  variant?: "grouped" | "standalone";
  showCategoryBadges?: boolean;
  displayCategory?: FanpageCategory;
}) {
  const categories = [...page.category].sort(
    (a, b) =>
      FANPAGE_PRIORITY_ORDER.indexOf(a) - FANPAGE_PRIORITY_ORDER.indexOf(b)
  );

  const primaryCategory = displayCategory || categories[0] || "other";
  const fallbackThumbnail = FANPAGE_THUMBNAILS[primaryCategory] || FANPAGE_THUMBNAILS.other;
  const isGrouped = variant === "grouped";

  return (
    <div
      role="link"
      tabIndex={0}
      title={page.name}
      onClick={() => openExternalUrl(page.url)}
      onKeyDown={(event) => openOnKeyboard(event, page.url)}
      className={cn(
        "group/item flex cursor-pointer items-center gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
        isGrouped
          ? "px-3.5 py-2.5 hover:bg-blue-50/40 dark:hover:bg-blue-500/10 sm:px-4 sm:py-3"
          : "rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-card px-3.5 py-3 shadow-sm dark:shadow-none hover:border-blue-200 dark:hover:border-blue-500/40 hover:bg-blue-50/20 dark:hover:bg-blue-500/10 hover:shadow-md dark:hover:shadow-none"
      )}
    >
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getFanpageAvatarUrl(page.url, fallbackThumbnail)}
          alt={page.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover/item:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== fallbackThumbnail) {
              target.src = fallbackThumbnail;
            }
          }}
        />
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <h4 className="truncate text-[13.5px] font-bold text-slate-900 dark:text-slate-100 transition-colors group-hover/item:text-blue-700 dark:group-hover/item:text-blue-400">
            {page.name}
          </h4>
        </div>

        <p className="line-clamp-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
          {page.description || "Kênh thông tin chính thức của HUFLIT."}
        </p>

        {showCategoryBadges && categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {categories.map((catKey) => {
              const config = FANPAGE_CATEGORIES[catKey] || FANPAGE_CATEGORIES.other;
              return <MetaBadge key={catKey} className={config.color} label={config.label} />;
            })}
          </div>
        )}
      </div>

      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600 transition-all duration-150 group-hover/item:translate-x-0.5 group-hover/item:text-blue-600 dark:group-hover/item:text-blue-400" />
    </div>
  );
}
