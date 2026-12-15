"use client";

import { memo, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, GraduationCap, Info, LibraryBig } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SearchField } from "@/components/features/news/SearchField";
import {
  COHORTS,
  DEFAULT_COHORT_ID,
  countMajors,
  getCohort,
  type Cohort,
  type MajorDoc,
} from "@/constants/curriculum";

const STORAGE_KEY = "huflit:ctdt:khoa";
const PORTAL_CATALOG_URL = "https://portal.huflit.edu.vn/News/Type/1020";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

const SYSTEM_ORDER = ["Chính quy", "Hệ từ xa"];

const sortGroups = (cohort: Cohort) =>
  [...cohort.groups].sort(
    (a, b) => SYSTEM_ORDER.indexOf(a.system) - SYSTEM_ORDER.indexOf(b.system)
  );

function MajorRow({ major }: { major: MajorDoc }) {
  return (
    <li>
      <a
        href={major.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-blue-50/50 dark:hover:bg-blue-500/10 focus-visible:outline-none focus-visible:bg-blue-50 dark:focus-visible:bg-blue-500/15"
      >
        <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-400 transition-colors group-hover:bg-blue-500/10 dark:group-hover:bg-blue-500/20 group-hover:text-blue-600 dark:group-hover:text-blue-400">
          <LibraryBig className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-300 sm:text-[13px]">
            {major.name}
          </span>
        </span>

        <ExternalLink
          className="h-3.5 w-3.5 flex-shrink-0 text-slate-400 dark:text-slate-500 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

function CurriculumTabInner() {
  const [cohortId, setCohortId] = useState(DEFAULT_COHORT_ID);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    const initial = getCohort(params.get("khoa")) ?? getCohort(stored);
    if (initial) setCohortId(initial.id);
  }, []);

  const cohort = getCohort(cohortId) ?? COHORTS[0];

  const selectCohort = (id: string) => {
    setCohortId(id);
    setQuery("");
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // localStorage có thể bị chặn ở chế độ riêng tư
    }
    const url = new URL(window.location.href);
    url.searchParams.set("khoa", id);
    window.history.replaceState({ tab: "curriculum" }, "", `${url.pathname}${url.search}${url.hash}`);
  };

  const normalizedQuery = normalize(query);

  const groups = useMemo(() => {
    const sorted = sortGroups(cohort);
    if (!normalizedQuery) return sorted;
    return sorted
      .map((group) => ({
        ...group,
        majors: group.majors.filter(
          (major) =>
            normalize(major.name).includes(normalizedQuery) ||
            major.code.toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((group) => group.majors.length > 0);
  }, [cohort, normalizedQuery]);

  const total = countMajors(cohort);
  const multiSystem = cohort.groups.length > 1;
  const hasResults = groups.length > 0;
  const matched = groups.reduce((sum, group) => sum + group.majors.length, 0);
  const isEdge = cohort.id === COHORTS[0].id || cohort.id === COHORTS[COHORTS.length - 1].id;

  return (
    <div className="space-y-3 pb-4">
      {/* Chọn khóa */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05, ease: "easeOut" }}
      >
      <Card className="gap-0 overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-card py-0 shadow-sm dark:shadow-none">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 px-3 pt-3.5 pb-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex-shrink-0 rounded-lg bg-blue-500/10 dark:bg-blue-500/15 p-1">
                <GraduationCap className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" strokeWidth={2} aria-hidden="true" />
              </div>
              <CardTitle className="truncate text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 sm:text-[12px]">
                Chọn khóa nhập học
              </CardTitle>
            </div>
            <span className="flex-shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              {cohort.id} · {cohort.year}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-2.5 sm:p-3">
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
            {COHORTS.map((item) => {
              const isActive = item.id === cohort.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectCohort(item.id)}
                  aria-pressed={isActive}
                  aria-label={`Khóa ${item.id}, nhập học năm ${item.year}`}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-2 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/25 dark:shadow-none"
                      : "border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-blue-50/40 dark:hover:bg-blue-500/15 hover:text-blue-700 dark:hover:text-blue-300"
                  }`}
                >
                  <span className="text-[12px] font-black leading-none tracking-tight">{item.id}</span>
                  <span
                    className={`text-[9.5px] font-medium leading-none ${
                      isActive ? "text-blue-100" : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {item.year}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
      </motion.div>

      {/* Danh sách ngành */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.14, ease: "easeOut" }}
      >
      <Card className="gap-0 overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-card py-0 shadow-sm dark:shadow-none">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 px-3 pt-3 pb-2.5 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-[12px] font-bold text-slate-800 dark:text-slate-100 sm:text-[13px]">
              Chương trình đào tạo {cohort.id}
            </CardTitle>
            <div className="flex flex-shrink-0 items-center gap-1.5">
              <span className="rounded-full bg-blue-50 dark:bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-300">
                {normalizedQuery ? `${matched}/${total} ngành` : `${total} ngành`}
              </span>
              <a
                href={PORTAL_CATALOG_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Mở danh mục chương trình đào tạo của tất cả các khóa trên portal HUFLIT"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-300 transition-colors hover:border-blue-200 dark:hover:border-blue-500/40 hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-300"
              >
                Mọi khóa
                <ExternalLink className="h-2.5 w-2.5 opacity-70" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="mt-2">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Tìm ngành (VD: công nghệ thông tin)"
              label="Tìm ngành"
            />
          </div>
        </CardHeader>

        {!isEdge && (
          <div
            className={`flex items-start gap-2 border-b px-3 py-2 text-[11px] leading-snug sm:px-4 ${
              cohort.note
                ? "border-amber-100 bg-amber-50/70 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                : "border-blue-100 bg-blue-50/60 text-blue-800 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
            }`}
          >
            <Info
              className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 ${
                cohort.note ? "text-amber-500 dark:text-amber-400" : "text-blue-500 dark:text-blue-400"
              }`}
              aria-hidden="true"
            />
            <span>
              {cohort.note ? `${cohort.note} ` : ""}
              CTĐT ghi “Áp dụng cho khóa … trở đi” và trường chỉ đăng lại khi ngành có thay
              đổi — nếu không thấy ngành của bạn, hãy xem tiếp các khóa gần nhất phía sau.
            </span>
          </div>
        )}

        <CardContent className="p-0">
          {!hasResults ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
                Không tìm thấy ngành khớp “{query.trim()}”
              </p>
              <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                Thử từ khóa ngắn hơn hoặc chọn khóa khác.
              </p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={`${group.system}-${group.page}`}>
                {multiSystem && (
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3 py-1.5 sm:px-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                      {group.system}
                    </span>
                    <a
                      href={group.page}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      Bài đăng gốc
                      <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {group.majors.map((major) => (
                    <MajorRow key={`${major.name}-${major.url}`} major={major} />
                  ))}
                </ul>
                {!normalizedQuery &&
                  group.extraLinks.map((extra) => (
                    <a
                      key={extra.url}
                      href={extra.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 transition-colors hover:bg-blue-50/50 dark:hover:bg-blue-500/10 hover:text-blue-700 dark:hover:text-blue-300 sm:px-4"
                    >
                      <ExternalLink className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
                      <span className="truncate">{extra.name}</span>
                    </a>
                  ))}
              </div>
            ))
          )}
        </CardContent>
      </Card>
      </motion.div>
    </div>
  );
}

export const CurriculumTab = memo(CurriculumTabInner);
