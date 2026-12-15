"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchFanpages,
  addFanpage,
  updateFanpage,
  deleteFanpage,
  type FanpageItem,
} from "@/lib/api/news";
import { useAdminSession } from "@/hooks/useAdminSession";
import { toast } from "sonner";

const SYNC_AFTER_CREATE_MS = 1500;

let cacheFanpageItems: FanpageItem[] | null = null;

function syncWithOptimisticFanpages(
  freshItems: FanpageItem[],
  optimisticItems: FanpageItem[]
) {
  const freshIds = new Set(freshItems.map((item) => item.id));
  const pendingItems = optimisticItems.filter((item) => !freshIds.has(item.id));

  return {
    items: [...pendingItems, ...freshItems],
    pendingItems,
  };
}

export function useFanpageState(options?: {
  loadFanpagesOnMount?: boolean;
}) {
  const loadFanpagesOnMount = options?.loadFanpagesOnMount ?? true;
  const [fanpageItems, setFanpageItems] = useState<FanpageItem[]>(cacheFanpageItems || []);
  const [isLoadingFanpages, setIsLoadingFanpages] = useState(
    loadFanpagesOnMount && !cacheFanpageItems
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { adminKey } = useAdminSession();
  const optimisticFanpageItems = useRef<FanpageItem[]>([]);

  // ── Loaders ────────────────────────────────────────────────────────────────

  const loadFanpages = useCallback(async (force = false) => {
    if (cacheFanpageItems && !force) {
      setIsLoadingFanpages(false);
      return;
    }
    setIsLoadingFanpages(true);
    try {
      const data = await fetchFanpages();
      const synced = syncWithOptimisticFanpages(data, optimisticFanpageItems.current);
      optimisticFanpageItems.current = synced.pendingItems;
      cacheFanpageItems = synced.items;
      setFanpageItems(synced.items);
    } catch {
      toast.error("Không thể tải danh sách Fanpage từ hệ thống.");
    } finally {
      setIsLoadingFanpages(false);
    }
  }, []);

  useEffect(() => {
    if (loadFanpagesOnMount) {
      loadFanpages();
    }
  }, [loadFanpages, loadFanpagesOnMount]);

  // ── Fanpage actions ───────────────────────────────────────────────────────

  const publishFanpage = async (fanpage: Omit<FanpageItem, "id" | "date">) => {
    if (!fanpage.name || fanpage.name.trim().length < 5) {
      toast.error("Tên fanpage phải có ít nhất 5 ký tự");
      return false;
    }
    if (!fanpage.url?.trim().startsWith("http")) {
      toast.error("Vui lòng nhập link Fanpage hợp lệ (bắt đầu bằng http)");
      return false;
    }

    setIsSubmitting(true);
    try {
      const res = await addFanpage(fanpage, adminKey);
      const createdFanpage = res.item;
      if (!createdFanpage) {
        toast.error(res.error || "Không thêm được Fanpage. Vui lòng thử lại sau.");
        return false;
      }

      optimisticFanpageItems.current = [
        createdFanpage,
        ...optimisticFanpageItems.current.filter(
          (item) => item.id !== createdFanpage.id
        ),
      ];
      const updated = [
        createdFanpage,
        ...fanpageItems.filter((item) => item.id !== createdFanpage.id),
      ];
      cacheFanpageItems = updated;
      setFanpageItems(updated);
      toast.success("Đã thêm Fanpage thành công!");
      setTimeout(() => loadFanpages(true), SYNC_AFTER_CREATE_MS);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  const editFanpageItem = async (id: string, fanpage: Omit<FanpageItem, "id" | "date">) => {
    if (!fanpage.name || fanpage.name.trim().length < 5) {
      toast.error("Tên fanpage phải có ít nhất 5 ký tự");
      return false;
    }
    if (!fanpage.url?.trim().startsWith("http")) {
      toast.error("Vui lòng nhập link Fanpage hợp lệ (bắt đầu bằng http)");
      return false;
    }

    setIsSubmitting(true);
    try {
      const res = await updateFanpage(id, fanpage, adminKey);
      if (!res.success) {
        toast.error(res.error || "Không cập nhật được Fanpage.");
        return false;
      }
      toast.success("Cập nhật Fanpage thành công!");
      optimisticFanpageItems.current = optimisticFanpageItems.current.map((page) =>
        page.id === id
          ? {
              ...page,
              name: fanpage.name,
              url: fanpage.url,
              category: fanpage.category,
              description: fanpage.description,
            }
          : page
      );
      const updated = fanpageItems.map((page) =>
        page.id === id
          ? {
              ...page,
              name: fanpage.name,
              url: fanpage.url,
              category: fanpage.category,
              description: fanpage.description,
            }
          : page
      );
      cacheFanpageItems = updated;
      setFanpageItems(updated);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeFanpageItem = async (id: string) => {
    setIsSubmitting(true);
    try {
      const res = await deleteFanpage(id, adminKey);
      if (!res.success) {
        toast.error(res.error || "Không xóa được Fanpage.");
        return false;
      }
      toast.success("Đã xóa Fanpage thành công!");
      optimisticFanpageItems.current = optimisticFanpageItems.current.filter(
        (page) => page.id !== id
      );
      const updated = fanpageItems.filter((page) => page.id !== id);
      cacheFanpageItems = updated;
      setFanpageItems(updated);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    fanpageItems,
    isLoadingFanpages,
    isSubmitting,
    publishFanpage,
    editFanpageItem,
    removeFanpageItem,
    refreshFanpages: () => loadFanpages(true),
  };
}
