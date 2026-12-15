"use client";

import { useCallback, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { AppHeader } from "@/components/layout/AppHeader";
import { StudentPromoBanner } from "@/components/layout/StudentPromoBanner";
import { BottomNav } from "@/components/layout/BottomNav";
import { FloatingFeedbackButton } from "@/components/layout/FloatingFeedbackButton";
import { PWAInstallGuide } from "@/components/layout/PWAInstallGuide";
import { AppFooter } from "@/components/layout/AppFooter";
import { TabSkeleton } from "@/components/features/TabSkeleton";
import { decodeRoadmapState } from "@/lib/share-utils";
import { toast } from "sonner";
import { type InitialRoadmapData } from "@/hooks/useRoadmapState";

const VALID_TABS = ["manual", "roadmap", "subject", "scale", "news", "curriculum"] as const;
type TabValue = (typeof VALID_TABS)[number];

const DEFAULT_TAB: TabValue = "manual";

const isValidTab = (tab: string | null): tab is TabValue =>
  Boolean(tab && VALID_TABS.includes(tab as TabValue));

const getTabFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");
  return isValidTab(tab) ? tab : DEFAULT_TAB;
};

const getTabUrl = (tab: TabValue) => {
  const url = new URL(window.location.href);
  url.searchParams.delete("s");
  url.searchParams.set("tab", tab);
  return `${url.pathname}${url.search}${url.hash}`;
};

// Dynamic Imports for performance optimization
const ScaleTab = dynamic(() => import("@/components/features/ScaleTab").then(mod => mod.ScaleTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

const SubjectTab = dynamic(() => import("@/components/features/SubjectTab").then(mod => mod.SubjectTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

const ManualTab = dynamic(() => import("@/components/features/ManualTab").then(mod => mod.ManualTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

const RoadmapTab = dynamic(() => import("@/components/features/RoadmapTab").then(mod => mod.RoadmapTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

const NewsTab = dynamic(() => import("@/components/features/NewsTab").then(mod => mod.NewsTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

const CurriculumTab = dynamic(() => import("@/components/features/CurriculumTab").then(mod => mod.CurriculumTab), {
  loading: () => <TabSkeleton />,
  ssr: false
});

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabValue>(DEFAULT_TAB);
  const [visitedTabs, setVisitedTabs] = useState<Set<TabValue>>(() => new Set<TabValue>([DEFAULT_TAB]));
  const [roadmapInitialData, setRoadmapInitialData] = useState<InitialRoadmapData | null>(null);

  const markTabVisited = useCallback((tab: TabValue) => {
    setVisitedTabs((prev) => {
      if (prev.has(tab)) return prev;
      const next = new Set(prev);
      next.add(tab);
      return next;
    });
  }, []);

  const handleTabChange = useCallback((tab: string) => {
    if (!isValidTab(tab)) return;

    setActiveTab(tab);
    markTabVisited(tab);
    
    const nextUrl = getTabUrl(tab);
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState({ tab }, "", nextUrl);
    }

    // Jump instantly so the scroll animation never competes with the mounting tab
    window.scrollTo(0, 0);
  }, [markTabVisited]);

  // Preload dynamic components and check for shared data
  useEffect(() => {
    // 1. Xử lý dữ liệu chia sẻ từ URL
    const params = new URLSearchParams(window.location.search);
    const sharedData = params.get("s");
    let loadedSharedRoadmap = false;
    
    if (sharedData) {
      const decoded = decodeRoadmapState(sharedData);
      if (decoded) {
        loadedSharedRoadmap = true;
        setRoadmapInitialData({
          gpa: decoded.currentGPA,
          credits: decoded.currentCredits,
          targetGPA: decoded.targetGPA,
          remainingCredits: decoded.remainingCredits,
          pendingRetakes: decoded.retakes
        });
        setActiveTab("roadmap");
        markTabVisited("roadmap");
        
        // Dọn dẹp URL để trông chuyên nghiệp hơn
        window.history.replaceState({ tab: "roadmap" }, "", getTabUrl("roadmap"));
        
        // Thông báo cho người dùng
        setTimeout(() => {
          toast.success("Lộ trình đã được nạp thành công", {
            description: "Dữ liệu từ liên kết chia sẻ đã sẵn sàng.",
            duration: 4000,
          });
        }, 800);
      }
    }

    if (!loadedSharedRoadmap) {
      const initialTab = getTabFromUrl();
      setActiveTab(initialTab);
      markTabVisited(initialTab);
      window.history.replaceState({ tab: initialTab }, "", getTabUrl(initialTab));
    }

    // 2. Preload secondary tabs when the browser is idle so tab switching feels instant
    const runPreload = () => {
      Promise.all([
        import("@/components/features/ScaleTab"),
        import("@/components/features/SubjectTab"),
        import("@/components/features/RoadmapTab"),
      ]).catch((err) => console.error("Preload failed", err));
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(runPreload, { timeout: 2500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timerId = window.setTimeout(runPreload, 2000);
    return () => window.clearTimeout(timerId);
  }, [markTabVisited]);

  useEffect(() => {
    const handlePopState = () => {
      const tab = getTabFromUrl();
      setActiveTab(tab);
      markTabVisited(tab);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [markTabVisited]);

  const handleSwitchToRoadmap = useCallback((data: InitialRoadmapData) => {
    setRoadmapInitialData(data);
    handleTabChange("roadmap");
  }, [handleTabChange]);

  return (
    <main className="relative min-h-dvh bg-slate-50/50 dark:bg-background text-slate-900 dark:text-foreground pt-safe flex flex-col transition-colors duration-300">
      {/* SEO H1 - Visually Hidden */}
      <h1 className="sr-only">HUFLIT GPA Strategist - Công cụ tính điểm GPA và lập lộ trình học tập thông minh cho sinh viên HUFLIT</h1>
      
      {/* Lightweight Ambient Background Gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[18%] -left-[16%] h-[58%] w-[58%] rounded-full bg-[radial-gradient(closest-side,rgba(191,219,254,0.45),transparent)] dark:bg-[radial-gradient(closest-side,rgba(30,58,138,0.22),transparent)]" />
        <div className="absolute bottom-[4%] -right-[12%] h-[50%] w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(207,250,254,0.45),transparent)] dark:bg-[radial-gradient(closest-side,rgba(22,78,99,0.18),transparent)]" />
        <div className="absolute top-[14%] right-[4%] h-[38%] w-[38%] rounded-full bg-[radial-gradient(closest-side,rgba(224,242,254,0.38),transparent)] dark:bg-[radial-gradient(closest-side,rgba(49,46,129,0.16),transparent)]" />
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full relative z-10 flex-1 flex flex-col">
        {/* Promo Banner ưu đãi sinh viên: Google AI Plus 1 năm free & Spotify Premium */}
        <StudentPromoBanner />
        
        {/* Header - Refactored to separate component */}
        <AppHeader activeTab={activeTab} onTabChange={handleTabChange} />
        <PWAInstallGuide />

        {/* Main Content Area */}
        <div className="max-w-[1074px] mx-auto px-3 sm:px-6 mt-4 w-full mobile-content-safe flex-1 flex flex-col">
          {visitedTabs.has("roadmap") && (
            <TabsContent value="roadmap" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <RoadmapTab initialData={roadmapInitialData} onSwitchTab={handleTabChange} />
            </TabsContent>
          )}

          {visitedTabs.has("manual") && (
            <TabsContent value="manual" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <ManualTab onSwitchToRoadmap={handleSwitchToRoadmap} />
            </TabsContent>
          )}

          {visitedTabs.has("subject") && (
            <TabsContent value="subject" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <SubjectTab />
            </TabsContent>
          )}

          {visitedTabs.has("scale") && (
            <TabsContent value="scale" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <ScaleTab />
            </TabsContent>
          )}

          {visitedTabs.has("news") && (
            <TabsContent value="news" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <NewsTab />
            </TabsContent>
          )}

          {visitedTabs.has("curriculum") && (
            <TabsContent value="curriculum" keepMounted className="focus-visible:outline-none focus-visible:ring-0 m-0 w-full">
              <CurriculumTab />
            </TabsContent>
          )}

          {/* Footer chân trang */}
          <AppFooter />
        </div>
      </Tabs>

      {/* Bottom Navigation — Mobile only */}
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Floating Feedback Pill — Desktop only */}
      <FloatingFeedbackButton />
    </main>
  );
}
