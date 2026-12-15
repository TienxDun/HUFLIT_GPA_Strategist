"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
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
  X,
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

const mobileRowClass =
  "group relative flex min-h-[52px] w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-slate-50/70 active:bg-slate-100/70 dark:hover:bg-slate-800/50 dark:active:bg-slate-800/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500";

const mobileIconSlotClass =
  "grid h-8 w-8 shrink-0 place-items-center text-slate-400 dark:text-slate-500 transition-colors";

function ThemeSwitch({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-7 w-[52px] shrink-0 items-center overflow-hidden rounded-full border transition-colors duration-500 motion-reduce:transition-none",
        checked
          ? "border-slate-700/80 bg-gradient-to-r from-[#0c1834] via-[#172a55] to-[#0d1b3a] dark:border-slate-600/80"
          : "border-sky-300/80 bg-gradient-to-r from-sky-300 via-sky-200 to-amber-100"
      )}
    >
      {/* Night sky: stars */}
      <span
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
          checked ? "opacity-100" : "opacity-0"
        )}
      >
        <span className="absolute left-[7px] top-[6px] h-[2px] w-[2px] rounded-full bg-white/95" />
        <span className="absolute left-[13px] top-[16px] h-[1.5px] w-[1.5px] rounded-full bg-white/70" />
        <span className="absolute left-[20px] top-[8px] h-[2px] w-[2px] rounded-full bg-white/80" />
        <span className="absolute left-[26px] top-[17px] h-[1.5px] w-[1.5px] rounded-full bg-white/60" />
        <span className="absolute left-[4px] top-[19px] h-px w-px rounded-full bg-white/60" />
      </span>

      {/* Day sky: cloud */}
      <span
        className={cn(
          "pointer-events-none absolute right-[4px] top-1/2 h-3 w-5 -translate-y-1/2 transition-opacity duration-500 motion-reduce:transition-none",
          checked ? "opacity-0" : "opacity-100"
        )}
      >
        <svg viewBox="0 0 24 12" className="h-full w-full fill-white/85" aria-hidden="true">
          <path d="M4 12a4 4 0 0 1 .6-7.96A5.5 5.5 0 0 1 15 3.5 3.5 3.5 0 0 1 19.5 7 3 3 0 0 1 19 12H4z" />
        </svg>
      </span>

      {/* Knob: sun or moon */}
      <span
        className={cn(
          "relative z-10 ml-0.5 flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          checked
            ? "translate-x-[24px] bg-gradient-to-br from-white via-slate-100 to-slate-300 shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
            : "translate-x-0 bg-gradient-to-br from-amber-200 via-amber-300 to-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.65)]"
        )}
      >
        {/* Moon craters */}
        <span
          className={cn(
            "absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none",
            checked ? "opacity-100" : "opacity-0"
          )}
        >
          <span className="absolute left-[5px] top-[5px] h-1.5 w-1.5 rounded-full bg-slate-300/80" />
          <span className="absolute right-[5px] bottom-[4px] h-2 w-2 rounded-full bg-slate-300/70" />
          <span className="absolute right-[6px] top-[6px] h-1 w-1 rounded-full bg-slate-300/70" />
        </span>
        {/* Sun core highlight */}
        <span
          className={cn(
            "h-2.5 w-2.5 rounded-full bg-orange-200/70 transition-opacity duration-300 motion-reduce:transition-none",
            checked ? "opacity-0" : "opacity-100"
          )}
        />
      </span>
    </span>
  );
}

function SnowSwitch({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-7 w-[52px] shrink-0 items-center overflow-hidden rounded-full border transition-colors duration-500 motion-reduce:transition-none",
        checked
          ? "border-sky-400/70 bg-gradient-to-r from-sky-700 via-sky-600 to-blue-500 shadow-[0_0_10px_rgba(56,189,248,0.35)]"
          : "border-slate-300/80 bg-gradient-to-r from-slate-100 to-slate-200 dark:border-slate-700 dark:from-slate-800 dark:to-slate-700"
      )}
    >
      {/* Falling snow + snowbank */}
      <span
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none",
          checked ? "opacity-100" : "opacity-0"
        )}
      >
        <span className="absolute left-[6px] top-[5px] h-[2px] w-[2px] rounded-full bg-white/95" />
        <span className="absolute left-[14px] top-[14px] h-[2px] w-[2px] rounded-full bg-white/80" />
        <span className="absolute left-[20px] top-[6px] h-[2px] w-[2px] rounded-full bg-white/85" />
        <span className="absolute left-[9px] top-[19px] h-[2px] w-[2px] rounded-full bg-white/75" />
        <span className="absolute left-[24px] top-[17px] h-[2px] w-[2px] rounded-full bg-white/80" />
        <span className="absolute -bottom-[3px] left-0 right-5 h-[9px] rounded-full bg-white/35" />
      </span>

      {/* Knob: snowball with snowflake */}
      <span
        className={cn(
          "relative z-10 ml-0.5 flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          checked
            ? "translate-x-[24px] bg-gradient-to-br from-white via-sky-50 to-sky-200 shadow-[0_2px_6px_rgba(2,132,199,0.4)]"
            : "translate-x-0 bg-gradient-to-br from-white to-slate-200 shadow-[0_2px_4px_rgba(15,23,42,0.18)] dark:from-slate-300 dark:to-slate-400"
        )}
      >
        <Snowflake
          className={cn(
            "h-3.5 w-3.5 transition-colors duration-300 motion-reduce:transition-none",
            checked ? "text-sky-600" : "text-slate-500"
          )}
          strokeWidth={2.25}
        />
      </span>
    </span>
  );
}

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
        <DialogContent
          showCloseButton={false}
          className="profile-sheet fixed left-0 right-0 bottom-0 top-auto z-50 flex max-h-[88dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-[28px_28px_0_0] border-none bg-white p-0 ring-0 shadow-[0_-12px_40px_rgba(15,23,42,0.18)] dark:border dark:border-slate-800 dark:bg-card sm:left-1/2 sm:right-auto sm:bottom-auto sm:top-1/2 sm:max-h-none sm:w-[95vw] sm:max-w-[400px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[32px] sm:ring-1 sm:shadow-2xl"
        >
          <DialogTitle className="sr-only">Thông tin tác giả</DialogTitle>
          <DialogClose
            render={
              <button
                type="button"
                aria-label="Đóng"
                className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm ring-1 ring-slate-200/80 transition-colors hover:bg-white hover:text-slate-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-800/90 dark:text-slate-300 dark:ring-slate-700 sm:right-5 sm:top-5"
              >
                <X className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
              </button>
            }
          />

          {/* Mobile bottom sheet */}
          <div className="flex min-h-0 flex-1 flex-col sm:hidden">
            <div className="flex shrink-0 items-center gap-3 px-4 pb-3 pr-14 pt-4">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-slate-100 shadow-sm ring-2 ring-slate-100 dark:bg-slate-800 dark:ring-slate-800">
                <Image
                  src={avatarSrc}
                  alt="Tiến Dũng"
                  fill
                  sizes="56px"
                  className="object-cover"
                  priority
                />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-[17px] font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-100">
                  Tiến Dũng
                </h3>
                <p className="mt-1 truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  K29 IT · HUFLIT
                </p>
              </div>
            </div>

            <div className="scrollbar-none min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
              <p className="px-2 pb-4 text-center text-[12px] font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                &ldquo;Mình hy vọng công cụ này sẽ giúp ích được cho mọi người trong hành trình chinh phục tấm bằng đại học tại HUFLIT.&rdquo;
              </p>

              <p className="px-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Tùy chọn
              </p>
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900/40 dark:divide-slate-800">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  aria-label="Chuyển giao diện sáng/tối"
                  onClick={handleToggleTheme}
                  className={mobileRowClass}
                >
                  <span className={mobileIconSlotClass}>
                    {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                      Giao diện tối
                      {isThemeNew && <NewPill />}
                    </span>
                    <span className="block truncate text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {themeStatus}
                    </span>
                  </span>
                  <ThemeSwitch checked={isDark} />
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isSnowOn}
                  aria-label="Bật hoặc tắt hiệu ứng tuyết rơi"
                  onClick={toggleSnow}
                  className={mobileRowClass}
                >
                  <span className={mobileIconSlotClass}>
                    <Snowflake className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                      Hiệu ứng tuyết rơi
                    </span>
                    <span className="block truncate text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {snowStatus}
                    </span>
                  </span>
                  <SnowSwitch checked={isSnowOn} />
                </button>
              </div>

              <p className="mt-4 px-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Hỗ trợ &amp; thông tin
              </p>
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900/40 dark:divide-slate-800">
                <button
                  type="button"
                  onClick={openFeedback}
                  className={cn(mobileRowClass, "focus-visible:ring-emerald-500")}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_90%_at_0%_0%,rgba(16,185,129,0.10),transparent_65%)] dark:bg-[radial-gradient(ellipse_80%_90%_at_0%_0%,rgba(16,185,129,0.16),transparent_65%)]"
                  />
                  <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white shadow-[0_4px_12px_rgba(16,185,129,0.28)] dark:bg-emerald-500">
                    <Lightbulb className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                  </span>
                  <span className="relative z-10 min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      Góp ý tính năng
                    </span>
                    <span className="block truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Đề xuất ý tưởng &amp; báo lỗi
                    </span>
                  </span>
                  <ChevronRight className="relative z-10 h-4 w-4 shrink-0 text-emerald-600/80 dark:text-emerald-400" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsChangelogOpen(true)}
                  className={mobileRowClass}
                >
                  <span className={mobileIconSlotClass}>
                    <Sparkles className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                    Nhật ký cập nhật
                  </span>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {latest.version}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                </button>

                <a
                  href={`${basePath}/legacy/index.html`}
                  className={mobileRowClass}
                >
                  <span className={mobileIconSlotClass}>
                    <History className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                    Mở trang tính điểm GPA cũ
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                </a>

                <Link
                  href="/privacy"
                  onClick={() => setIsOpen(false)}
                  className={mobileRowClass}
                >
                  <span className={mobileIconSlotClass}>
                    <ShieldCheck className="h-[18px] w-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                    Chính sách bảo mật
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-white px-4 pt-3 pb-[calc(var(--app-safe-bottom)+0.75rem)] dark:border-slate-800 dark:bg-card">
              <a
                href="https://www.facebook.com/tienxdun/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-blue-600 text-[13px] font-bold text-white shadow-md shadow-blue-500/20 transition-colors hover:bg-blue-700 active:scale-[0.99]"
              >
                <MessageCircle className="h-4 w-4 fill-white/20" aria-hidden="true" />
                <span>Nhắn tin qua Facebook</span>
              </a>
            </div>
          </div>

          {/* Desktop dialog */}
          <div className="hidden sm:block">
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
                <ThemeSwitch checked={isDark} />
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
                <SnowSwitch checked={isSnowOn} />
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
