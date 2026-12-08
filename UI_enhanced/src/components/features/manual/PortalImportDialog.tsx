"use client";

import { useState } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  ClipboardPaste,
  CloudUpload,
  Copy,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface PortalImportDialogProps {
  onImport: (text: string) => void;
  triggerVariant?: "default" | "primary";
}

const PortalImportDialog = ({ onImport, triggerVariant = "default" }: PortalImportDialogProps) => {
  const [importText, setImportText] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const trimmedText = importText.trim();
  const lineCount = trimmedText ? trimmedText.split(/\r?\n/).length : 0;

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.info("Bộ nhớ tạm đang trống", {
          description: "Hãy sao chép bảng điểm từ Portal trước rồi thử lại.",
        });
        return;
      }
      setImportText(text);
      toast.success("Đã dán dữ liệu bảng điểm");
    } catch {
      toast.info("Hãy nhấn giữ vào ô bên dưới để dán");
    }
  };

  const handleImport = () => {
    if (!trimmedText) return;
    onImport(importText);
    setImportText("");
    setIsOpen(false);
  };

  return (
    <div className={triggerVariant === "primary" ? "" : "pt-2"}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger render={
          triggerVariant === "primary" ? (
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/15 transition-all rounded-xl h-11 text-xs sm:text-sm gap-2 cursor-pointer" />
          ) : (
            <Button variant="outline" className="w-full bg-white dark:bg-slate-900/70 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-300 font-bold shadow-sm dark:shadow-none hover:bg-blue-50 dark:hover:bg-blue-500/15 hover:border-blue-300 dark:hover:border-blue-500/50 transition-all rounded-xl h-10 text-xs gap-2" />
          )
        }>
          <CloudUpload className="h-4 w-4" /> Nhập dữ liệu từ Portal
        </DialogTrigger>

        <DialogContent className="w-[95vw] max-w-3xl bg-white dark:bg-card border-slate-200 dark:border-slate-800 shadow-2xl p-0 overflow-hidden rounded-3xl">
          <DialogHeader className="px-5 py-4 pr-12 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
                <CloudUpload className="h-4 w-4" />
              </div>
              <DialogTitle className="text-base sm:text-lg font-extrabold text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                Nhập dữ liệu Portal
              </DialogTitle>
            </div>
            <DialogDescription className="sr-only">
              Dán bảng điểm từ Portal HUFLIT để tự động nhập điểm.
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-5 space-y-5">
            {/* Step-by-Step Instructions */}
            {/* Unified Step-by-Step Flow */}
            <div className="bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-none">
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
                {[
                  { step: 1, text: "Truy cập Portal", subText: "Mở trang điểm ở đây nè! ", icon: ExternalLink, url: "https://portal.huflit.edu.vn/Home/Marks" },
                  { step: 2, text: "Sao chép tất cả", subText: "Ctrl+A & Ctrl+C", icon: Copy },
                  { step: 3, text: "Dán vào ô dưới", subText: "Ctrl+V để nhập", icon: ClipboardCheck }
                ].map((s) => {
                  const isLink = !!s.url;
                  const Component = isLink ? 'a' : 'div' as any;
                  
                  return (
                    <Component 
                      key={s.step} 
                      href={s.url}
                      target={isLink ? "_blank" : undefined}
                      rel={isLink ? "noopener noreferrer" : undefined}
                      className={`flex items-center gap-3 p-3.5 transition-all group ${isLink ? 'hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer' : ''}`}
                    >
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-500/25 group-hover:scale-110 transition-transform">
                        <s.icon className="w-4 h-4" strokeWidth={2.5} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black text-blue-400 uppercase tracking-tighter">BƯỚC 0{s.step}</span>
                          {isLink && <ExternalLink className="w-2.5 h-2.5 text-blue-400/50 group-hover:text-blue-500 transition-colors" />}
                        </div>
                        <span className={`text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-none truncate ${isLink ? 'group-hover:underline group-hover:text-blue-700 dark:group-hover:text-blue-300' : ''}`}>
                          {s.text}
                        </span>
                        <span className={`text-[10px] mt-1 leading-none ${isLink ? 'text-blue-600 dark:text-blue-400 font-bold underline underline-offset-2 decoration-blue-300 dark:decoration-blue-500/50' : 'text-slate-500 dark:text-slate-400 font-medium'}`}>
                          {s.subText}
                        </span>
                      </div>
                    </Component>
                  );
                })}
              </div>
            </div>

            {/* Enhanced Textarea Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
              {/* Toolbar */}
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      trimmedText ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  />
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider truncate ${
                      trimmedText ? "text-emerald-700 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {trimmedText ? `Sẵn sàng • ${lineCount} dòng` : "Chờ dữ liệu"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50/80 dark:bg-blue-500/15 px-2.5 py-1 text-[11px] font-bold text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-500/25 active:scale-95 transition-all duration-150 cursor-pointer"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    <span>Dán nhanh</span>
                  </button>

                  {importText.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setImportText("")}
                      aria-label="Xóa dữ liệu đã dán"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-rose-500/15 hover:border-red-200 dark:hover:border-rose-500/30 hover:text-red-600 dark:hover:text-rose-300 active:scale-95 transition-all duration-150 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Xóa</span>
                    </button>
                  )}
                </div>
              </div>

              <textarea
                className="w-full h-[160px] sm:h-[200px] p-3.5 bg-transparent font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-200 outline-none resize-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="Dán toàn bộ nội dung bảng điểm từ Portal vào đây..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="mx-0 mb-0 p-4 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex flex-row items-center gap-2.5 sm:justify-end rounded-b-3xl">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="h-11 rounded-xl border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex-1 sm:flex-none sm:px-6 transition-all"
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleImport}
              disabled={!trimmedText}
              className={`h-11 rounded-xl font-bold text-sm tracking-tight flex-[2] sm:flex-none sm:px-7 inline-flex items-center justify-center gap-1.5 transition-all duration-200 ${
                !trimmedText
                  ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 active:scale-[0.98]"
              }`}
            >
              <span>Bắt đầu phân tích</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PortalImportDialog;
