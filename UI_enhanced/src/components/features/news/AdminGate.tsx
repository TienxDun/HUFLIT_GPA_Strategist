"use client";

import { useState } from "react";
import { Check, Lock, LogOut, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/hooks/useAdminSession";

/**
 * Cổng đăng nhập Admin cho khối Tin tức & Kênh thông tin.
 * Mã Admin được gửi lên Apps Script để xác thực, không so sánh ở client.
 */
export function AdminGate() {
  const { isAdmin, isVerifying, login, logout } = useAdminSession();
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [keyInput, setKeyInput] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await login(keyInput);
    if (ok) {
      setKeyInput("");
      setIsPromptOpen(false);
    }
  };

  if (isAdmin) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-3 w-3" />
          Admin
        </span>
        <button
          type="button"
          onClick={logout}
          aria-label="Thoát chế độ Admin"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <LogOut className="h-3 w-3" />
          Thoát
        </button>
      </div>
    );
  }

  if (isPromptOpen) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
        <input
          type="password"
          value={keyInput}
          onChange={(event) => setKeyInput(event.target.value)}
          placeholder="Mã Admin..."
          aria-label="Nhập mã Admin"
          autoFocus
          disabled={isVerifying}
          className="h-8 w-32 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-[11px] font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
        />
        <Button
          type="submit"
          size="sm"
          disabled={isVerifying || !keyInput.trim()}
          className="h-8 gap-1 rounded-lg bg-blue-600 px-2.5 text-[11px] font-bold text-white hover:bg-blue-700"
        >
          <Check className="h-3 w-3" />
          {isVerifying ? "..." : "Xác nhận"}
        </Button>
        <button
          type="button"
          onClick={() => {
            setIsPromptOpen(false);
            setKeyInput("");
          }}
          disabled={isVerifying}
          className="h-8 rounded-lg px-1.5 text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
        >
          Hủy
        </button>
      </form>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setIsPromptOpen(true)}
      aria-label="Đăng nhập Admin để quản lý kênh thông tin"
      className="h-8 gap-1.5 rounded-lg border-slate-200/80 dark:border-slate-700 px-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
    >
      <Lock className="h-3.5 w-3.5" />
      Quản lý
    </Button>
  );
}
