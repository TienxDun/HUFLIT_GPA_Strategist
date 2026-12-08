import { type CategoryMap } from "@/components/features/news/news-types";
import { type HandbookCategoryKey } from "./types";

export const HANDBOOK_SOURCE_URL =
  "https://huflit.edu.vn/vi/trai-nghiem-tai-huflit/so-tay-sinh-vien/2026/";

export const HANDBOOK_CATEGORIES: CategoryMap<HandbookCategoryKey> = {
  academic: {
    label: "Học vụ",
    color: "bg-blue-50/90 text-blue-600 border-blue-200/80 hover:bg-blue-100/90",
  },
  scholarship: {
    label: "Học bổng",
    color: "bg-amber-50/90 text-amber-600 border-amber-200/80 hover:bg-amber-100/90",
  },
  campus: {
    label: "Cơ sở",
    color: "bg-emerald-50/90 text-emerald-600 border-emerald-200/80 hover:bg-emerald-100/90",
  },
  services: {
    label: "Liên hệ",
    color: "bg-indigo-50/90 text-indigo-600 border-indigo-200/80 hover:bg-indigo-100/90",
  },
  life: {
    label: "Đời sống",
    color: "bg-rose-50/90 text-rose-600 border-rose-200/80 hover:bg-rose-100/90",
  },
  career: {
    label: "Nghề nghiệp",
    color: "bg-sky-50/90 text-sky-600 border-sky-200/80 hover:bg-sky-100/90",
  },
  about: {
    label: "Về HUFLIT",
    color: "bg-slate-50/90 text-slate-600 border-slate-200/80 hover:bg-slate-100/90",
  },
};
