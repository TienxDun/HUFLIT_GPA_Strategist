"use client";

import React, { memo, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Megaphone } from "lucide-react";

import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { HANDBOOK_ENTRIES } from "@/constants/handbook";
import { useAdminSession } from "@/hooks/useAdminSession";
import { useFanpageState } from "@/hooks/useFanpageState";
import { cn } from "@/lib/utils";

import { AdminGate } from "./news/AdminGate";
import { HandbookSection } from "./handbook/HandbookSection";
import { SectionLoadingSkeleton } from "./news/SectionLoadingSkeleton";
import { countByCategory } from "./news/news-utils";
import { useFanpageForm } from "./news/useFanpageForm";

const FanpageSection = dynamic(
  () => import("./news/FanpageSection").then((mod) => mod.FanpageSection),
  {
    ssr: false,
    loading: () => <SectionLoadingSkeleton />,
  }
);

const ManageFanpagesModal = dynamic(
  () => import("./news/ManageFanpagesModal").then((mod) => mod.ManageFanpagesModal),
  { ssr: false }
);

const FanpageFormModal = dynamic(
  () => import("./news/FanpageFormModal").then((mod) => mod.FanpageFormModal),
  { ssr: false }
);

type ActiveSection = "handbook" | "fanpages";

export const NewsTab = memo(() => {
  const [activeSection, setActiveSection] = useState<ActiveSection>("handbook");
  const [isManageFanpagesOpen, setIsManageFanpagesOpen] = useState(false);
  const { isAdmin } = useAdminSession();
  const {
    fanpageItems,
    isLoadingFanpages,
    isSubmitting,
    publishFanpage,
    editFanpageItem,
    removeFanpageItem,
    refreshFanpages,
  } = useFanpageState({
    loadFanpagesOnMount: activeSection === "fanpages",
  });

  const form = useFanpageForm();
  const [activeFanpageCategory, setActiveFanpageCategory] = useState<string>("all");
  const [fanpageSearch, setFanpageSearch] = useState("");

  const filteredFanpages = useMemo(() => {
    const query = fanpageSearch.trim().toLowerCase();

    return fanpageItems.filter((page) => {
      const matchesCategory =
        activeFanpageCategory === "all" ||
        page.category.includes(activeFanpageCategory as never);
      const matchesSearch =
        !query ||
        page.name.toLowerCase().includes(query) ||
        page.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeFanpageCategory, fanpageItems, fanpageSearch]);

  const fanpageCategoryCounts = useMemo(() => countByCategory(fanpageItems), [fanpageItems]);

  const handleSubmitFanpage = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload = {
      name: form.fanpage.name,
      url: form.fanpage.url,
      category: form.fanpage.category,
      description: form.fanpage.description,
    };
    const success = form.editingId
      ? await editFanpageItem(form.editingId, payload)
      : await publishFanpage(payload);

    if (success) form.close();
  };

  const switcherItems: {
    id: ActiveSection;
    label: string;
    mobileLabel: string;
    count: number | null;
    icon: typeof BookOpen;
  }[] = [
    {
      id: "handbook",
      label: "Sổ tay Sinh viên",
      mobileLabel: "Sổ tay SV",
      count: HANDBOOK_ENTRIES.length,
      icon: BookOpen,
    },
    {
      id: "fanpages",
      label: "Kênh thông tin HUFLIT",
      mobileLabel: "Kênh thông tin",
      count: fanpageItems.length > 0 ? fanpageItems.length : null,
      icon: Megaphone,
    },
  ];

  return (
    <div className="min-w-full space-y-4 pb-8">
      {/* Segmented Switch */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        role="tablist"
        aria-label="Chuyển đổi giữa Sổ tay Sinh viên và Kênh thông tin HUFLIT"
        className="grid w-full grid-cols-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-card/90 p-1 shadow-sm dark:shadow-none backdrop-blur-sm"
      >
        {switcherItems.map((item) => {
          const isActive = activeSection === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSection(item.id)}
              className={cn(
                "relative z-10 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer sm:px-4",
                isActive ? "text-blue-700 dark:text-blue-300" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="news-subtab-active"
                  className="absolute inset-0 rounded-xl bg-blue-50 dark:bg-blue-500/15 shadow-sm dark:shadow-none ring-1 ring-blue-100 dark:ring-blue-500/30 -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                />
              )}
              <Icon className={cn("h-3.5 w-3.5 shrink-0", isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500")} />
              <span className="truncate sm:hidden">{item.mobileLabel}</span>
              <span className="hidden truncate sm:inline">{item.label}</span>
              {item.count !== null && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                    isActive ? "bg-blue-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </motion.div>

      {/* Full-width active view */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="w-full"
        >
          {activeSection === "handbook" ? (
            <HandbookSection />
          ) : (
            <FanpageSection
              activeCategory={activeFanpageCategory}
              counts={fanpageCategoryCounts}
              filteredFanpages={filteredFanpages}
              isLoading={isLoadingFanpages}
              items={fanpageItems}
              search={fanpageSearch}
              adminSlot={<AdminGate />}
              onAdd={isAdmin ? () => form.openCreate() : undefined}
              onCategoryChange={setActiveFanpageCategory}
              onManage={isAdmin ? () => setIsManageFanpagesOpen(true) : undefined}
              onRefresh={refreshFanpages}
              onSearchChange={setFanpageSearch}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {form.isOpen && (
        <FanpageFormModal
          form={form}
          isSubmitting={isSubmitting}
          onSubmitFanpage={handleSubmitFanpage}
        />
      )}

      {isManageFanpagesOpen && isAdmin && (
        <ManageFanpagesModal
          isOpen={isManageFanpagesOpen}
          onClose={() => setIsManageFanpagesOpen(false)}
          fanpages={fanpageItems}
          onEdit={form.openFanpageEdit}
          onDelete={removeFanpageItem}
          onAdd={() => form.openCreate()}
          isSubmitting={isSubmitting}
        />
      )}

      <ScrollToTop />
    </div>
  );
});

NewsTab.displayName = "NewsTab";
