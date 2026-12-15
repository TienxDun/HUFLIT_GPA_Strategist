import { type CategoryMap, type FanpageCategory } from "./news-types";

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

export const FANPAGE_THUMBNAILS: Record<FanpageCategory, string> = {
  school: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=600&auto=format&fit=crop",
  union: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop",
  faculty: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
  club: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop",
  other: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600&auto=format&fit=crop",
};
