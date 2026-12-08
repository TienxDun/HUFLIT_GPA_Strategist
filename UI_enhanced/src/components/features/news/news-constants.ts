import { type CategoryMap, type FanpageCategory, type NewsCategory } from "./news-types";

export const PRESET_THUMBNAILS = [
  {
    id: "announcement",
    label: "Thông báo học vụ",
    url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "activity",
    label: "Hoạt động & Sự kiện",
    url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "scholarship",
    label: "Học bổng & Khen thưởng",
    url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "general",
    label: "Tin tức chung",
    url: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600&auto=format&fit=crop",
  },
] as const;

export const NEWS_CATEGORIES: CategoryMap<NewsCategory> = {
  announcement: {
    label: "Thông báo",
    color: "bg-rose-50/90 text-rose-600 border-rose-200/80 hover:bg-rose-100/90 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25 dark:hover:bg-rose-500/25",
  },
  scholarship: {
    label: "Học bổng",
    color: "bg-amber-50/90 text-amber-600 border-amber-200/80 hover:bg-amber-100/90 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25 dark:hover:bg-amber-500/25",
  },
  activity: {
    label: "Hoạt động",
    color: "bg-sky-50/90 text-sky-600 border-sky-200/80 hover:bg-sky-100/90 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/25 dark:hover:bg-sky-500/25",
  },
  other: {
    label: "Tin tức khác",
    color: "bg-slate-50/90 text-slate-600 border-slate-200/80 hover:bg-slate-100/90 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700/80",
  },
};

export const FANPAGE_CATEGORIES: CategoryMap<FanpageCategory> = {
  school: {
    label: "Trường",
    color: "bg-blue-50/90 text-blue-600 border-blue-200/80 hover:bg-blue-100/90 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/25 dark:hover:bg-blue-500/25",
  },
  union: {
    label: "Đoàn - Hội",
    color: "bg-purple-50/90 text-purple-600 border-purple-200/80 hover:bg-purple-100/90 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/25 dark:hover:bg-purple-500/25",
  },
  faculty: {
    label: "Khoa",
    color: "bg-emerald-50/90 text-emerald-600 border-emerald-200/80 hover:bg-emerald-100/90 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25 dark:hover:bg-emerald-500/25",
  },
  club: {
    label: "CLB",
    color: "bg-pink-50/90 text-pink-600 border-pink-200/80 hover:bg-pink-100/90 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/25 dark:hover:bg-pink-500/25",
  },
  other: {
    label: "Khác",
    color: "bg-slate-50/90 text-slate-600 border-slate-200/80 hover:bg-slate-100/90 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700/80",
  },
};

export const URL_PREVIEW_STYLES = [
  {
    match: ["facebook.com", "fb.watch"],
    label: "Facebook",
    tone: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/25",
    accent: "from-blue-600/85 to-sky-500/70",
  },
  {
    match: ["portal.huflit.edu.vn"],
    label: "Portal",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25",
    accent: "from-emerald-600/85 to-teal-500/70",
  },
  {
    match: ["huflit.edu.vn"],
    label: "HUFLIT",
    tone: "bg-red-50 text-red-700 border-red-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
    accent: "from-red-600/85 to-rose-500/70",
  },
  {
    match: ["docs.google.com", "drive.google.com", "forms.gle"],
    label: "Google",
    tone: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25",
    accent: "from-amber-500/85 to-yellow-500/70",
  },
  {
    match: ["youtube.com", "youtu.be"],
    label: "Video",
    tone: "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/25",
    accent: "from-rose-600/85 to-orange-500/70",
  },
] as const;

export const NEWS_CATEGORY_FALLBACKS: Record<NewsCategory, string> = {
  announcement: PRESET_THUMBNAILS[0].url,
  activity: PRESET_THUMBNAILS[1].url,
  scholarship: PRESET_THUMBNAILS[2].url,
  other: PRESET_THUMBNAILS[3].url,
};

export const FANPAGE_THUMBNAILS: Record<FanpageCategory, string> = {
  school: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600&auto=format&fit=crop",
  union: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop",
  faculty: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
  club: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
  other: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600&auto=format&fit=crop",
};

