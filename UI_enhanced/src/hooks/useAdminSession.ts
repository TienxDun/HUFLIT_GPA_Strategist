"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { verifyAdminKey } from "@/lib/api/feedback";

const STORAGE_KEY = "huflit_gpa_admin_key";

function readStored(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeStored(key: string) {
  if (typeof window === "undefined") return;
  try {
    if (key) window.sessionStorage.setItem(STORAGE_KEY, key);
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Chế độ ẩn danh chặn storage: phiên vẫn sống trong bộ nhớ tab
  }
}

let adminKey = readStored();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function applyKey(key: string) {
  if (adminKey === key) return;
  adminKey = key;
  writeStored(key);
  listeners.forEach((listener) => listener());
}

/** Mã Admin hiện hành cho code ngoài React (callback, fetch helper). */
export function getAdminKey(): string {
  return adminKey;
}

export function useAdminSession() {
  const currentKey = useSyncExternalStore(
    subscribe,
    () => adminKey,
    () => ""
  );
  const [isVerifying, setIsVerifying] = useState(false);

  const login = useCallback(async (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) {
      toast.error("Vui lòng nhập mã Admin");
      return false;
    }

    setIsVerifying(true);
    try {
      const res = await verifyAdminKey(trimmed);
      if (!res.success) {
        toast.error(res.error || "Mã Admin không chính xác");
        return false;
      }
      applyKey(trimmed);
      toast.success("Đã đăng nhập Admin");
      return true;
    } finally {
      setIsVerifying(false);
    }
  }, []);

  const logout = useCallback(() => {
    applyKey("");
    toast.info("Đã thoát chế độ Admin");
  }, []);

  return {
    isAdmin: Boolean(currentKey),
    adminKey: currentKey,
    isVerifying,
    login,
    logout,
  };
}
