"use client";

import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  History,
  Lightbulb,
  MessageCircle,
  Check,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Moon,
  Sun,
  Snowflake,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo, useState } from "react";
import { ChangelogDialog } from "./ChangelogDialog";
import { NewPill } from "./NewFeatureBadge";
import { getLatestVersion } from "@/constants/changelog";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useSnow } from "@/components/providers/SnowProvider";
import { useFeedbackDialog } from "@/components/providers/FeedbackProvider";
import { useThemeTransition } from "@/hooks/useThemeTransition";
import { consumeNewFeature, useIsFeatureNew } from "@/hooks/useWhatsNew";
import { cn } from "@/lib/utils";

export const AuthorInfoDialog = memo(({ children }: { children: React.ReactElement }) => {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const avatarSrc = `${basePath}/ava.jpg`;
  const [isOpen, setIsOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const { openFeedback } = useFeedbackDialog();
  const latest = getLatestVersion();
  const { theme, resolvedTheme, mounted } = useTheme();
  const { snowEnabled, toggleSnow, mounted: snowMounted } = useSnow();
  const runThemeTransition = useThemeTransition();
  const isThemeNew = useIsFeatureNew("darkMode");
  const isDark = mounted && resolvedTheme === "dark";
  const isSnowOn = snowMounted && snowEnabled;
  const snowStatus = !snowMounted
    ? "Đang tải…"
    : isSnowOn
      ? "Đang bật"
      : "Đang tắt";

  const themeStatus = !mounted
    ? "Đang tải…"
    : theme === "system"
      ? "Theo cài đặt hệ thống"
      : isDark
        ? "Đang bật"
        : "Đang tắt";

  const handleToggleTheme = (event: React.MouseEvent<HTMLButtonElement>) => {
    const origin =
      event.detail === 0
        ? undefined
        : { x: event.clientX, y: event.clientY };
    runThemeTransition(isDark ? "light" : "dark", origin);
    consumeNewFeature("darkMode");
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger render={children} />
        <DialogContent className="w-[92vw] sm:w-[95vw] max-w-[400px] p-0 overflow-hidden border-none dark:border dark:border-slate-800 bg-white dark:bg-card rounded-[32px] shadow-2xl">
          {/* Header Background */}
          <div className="relative h-32 bg-gradient-to-b from-blue-100 to-white dark:from-blue-950/60 dark:to-card flex items-start justify-between p-4">
          </div>

          {/* Profile Content */}
          <div className="relative px-6 pb-7 text-center -mt-16">
            {/* Avatar Container */}
            <div className="relative w-32 h-32 mx-auto mb-4 group">
              <div className="absolute inset-0 rounded-full bg-white dark:bg-card p-1.5 shadow-xl transition-transform group-hover:scale-105 duration-500">
                <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white dark:border-card ring-2 ring-blue-50/50 dark:ring-blue-500/20">
                  <Image
                    src={avatarSrc}
                    alt="Tiến Dũng"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
              {/* Badge */}
              <div className="absolute bottom-1 right-1 w-8 h-8 bg-blue-500 border-4 border-white dark:border-card rounded-full flex items-center justify-center shadow-lg animate-in zoom-in-50 duration-500 delay-300">
                <Check className="h-4 w-4 text-white stroke-[3]" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-1">Tiến Dũng</h3>
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 dark:bg-rose-500/15 text-red-500 dark:text-rose-300 text-xs font-bold tracking-wider mb-2">
              K29 IT - HUFLIT
            </div>

            <p className="text-slate-500 dark:text-slate-400 text-[13px] leading-relaxed mb-6 px-3 font-medium">
              &ldquo;Mình hy vọng công cụ này sẽ giúp ích được cho mọi người trong hành trình chinh phục tấm bằng đại học tại HUFLIT.&rdquo;
            </p>

            {/* Inset Grouped List (iOS / Apple Style) */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 shadow-xs divide-y divide-slate-100 dark:divide-slate-800">
              {/* Item 1 (Featured): Góp ý tính năng */}
              <button
                type="button"
                onClick={openFeedback}
                className="relative group flex w-full items-center gap-3 px-3.5 py-3.5 text-left cursor-pointer bg-white dark:bg-slate-800/80 hover:bg-slate-50/80 dark:hover:bg-slate-800 active:bg-slate-100/70 dark:active:bg-slate-800/95 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_90%_at_0%_0%,rgba(16,185,129,0.10),transparent_65%)] dark:bg-[radial-gradient(ellipse_80%_90%_at_0%_0%,rgba(16,185,129,0.16),transparent_65%)]"
                />
                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 dark:bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.32)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  <Lightbulb className="h-4 w-4" strokeWidth={2.25} />
                </div>
                <div className="relative z-10 flex-1 min-w-0">
                  <span className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                    Góp ý tính năng
                  </span>
                  <p className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                    Đề xuất ý tưởng & báo lỗi
                  </p>
                </div>
                <ChevronRight className="relative z-10 h-4 w-4 shrink-0 text-emerald-600/80 dark:text-emerald-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 group-hover:translate-x-0.5 transition-all motion-reduce:transition-none" />
              </button>

              {/* Item 2: Nhật ký cập nhật */}
              <button
                type="button"
                onClick={() => setIsChangelogOpen(true)}
                className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white dark:hover:bg-slate-800/70 active:bg-slate-100/70 dark:active:bg-slate-800 cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-100/70 dark:border-indigo-500/25 transition-transform group-hover:scale-105">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 min-w-0 pr-0.5">
                  <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    Nhật ký cập nhật
                  </span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100/80 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30 shrink-0">
                    {latest.version}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
              </button>

              {/* Item 2: Giao diện tối */}
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label="Chuyển giao diện sáng/tối"
                onClick={handleToggleTheme}
                className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white dark:hover:bg-slate-800/70 active:bg-slate-100/70 dark:active:bg-slate-800 cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-100/70 dark:border-amber-500/25 transition-transform group-hover:scale-105">
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      Giao diện tối
                    </span>
                    {isThemeNew && <NewPill />}
                  </div>
                  <p className="truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    {themeStatus}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors",
                    isDark ? "bg-blue-600" : "bg-slate-200 dark:bg-slate-700"
                  )}
                >
                  <span
                    className={cn(
                      "block h-4 w-4 rounded-full bg-white dark:bg-slate-100 shadow-lg transition-transform",
                      isDark ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </span>
              </button>

              {/* Item 2b: Hiệu ứng tuyết rơi */}
              <button
                type="button"
                role="switch"
                aria-checked={isSnowOn}
                aria-label="Bật hoặc tắt hiệu ứng tuyết rơi"
                onClick={toggleSnow}
                className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white dark:hover:bg-slate-800/70 active:bg-slate-100/70 dark:active:bg-slate-800 cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-100/70 dark:border-sky-500/25 transition-transform group-hover:scale-105">
                  <Snowflake className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    Hiệu ứng tuyết rơi
                  </span>
                  <p className="truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    {snowStatus}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors",
                    isSnowOn ? "bg-sky-500" : "bg-slate-200 dark:bg-slate-700"
                  )}
                >
                  <span
                    className={cn(
                      "block h-4 w-4 rounded-full bg-white dark:bg-slate-100 shadow-lg transition-transform",
                      isSnowOn ? "translate-x-5" : "translate-x-0.5"
                    )}
                  />
                </span>
              </button>

              {/* Item 4: Mở trang tính điểm GPA cũ (Công cụ cũ) */}
              <a
                href={`${basePath}/legacy/index.html`}
                className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white dark:hover:bg-slate-800/70 active:bg-slate-100/70 dark:active:bg-slate-800 cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-100/70 dark:border-blue-500/25 transition-transform group-hover:scale-105">
                  <History className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    Mở trang tính điểm GPA cũ
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
              </a>

              {/* Item 5: Chính sách bảo mật */}
              <Link
                href="/privacy"
                onClick={() => setIsOpen(false)}
                className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white dark:hover:bg-slate-800/70 active:bg-slate-100/70 dark:active:bg-slate-800 cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-100/70 dark:border-sky-500/25 transition-transform group-hover:scale-105">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    Chính sách bảo mật
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>

            {/* Primary CTA: Nhắn tin qua Facebook (Nổi bật độc lập) */}
            <a
              href="https://www.facebook.com/tienxdun/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3.5 flex h-11 sm:h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-500/25 active:scale-[0.98] transition-all"
            >
              <MessageCircle className="h-4 w-4 fill-white/20" />
              <span>Nhắn tin qua Facebook</span>
            </a>
          </div>
        </DialogContent>
      </Dialog>

      <ChangelogDialog
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />
    </>
  );
});


AuthorInfoDialog.displayName = "AuthorInfoDialog";
