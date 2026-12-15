"use client";

import { Edit2, Plus } from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { FanpageForm } from "./FanpageForm";
import { type FanpageFormState } from "./useFanpageForm";

export function FanpageFormModal({
  form,
  isSubmitting,
  onSubmitFanpage,
}: {
  form: FanpageFormState;
  isSubmitting: boolean;
  onSubmitFanpage: (event: React.FormEvent) => void;
}) {
  const isEditing = Boolean(form.editingId);

  return (
    <Dialog open={form.isOpen} onOpenChange={(open) => !open && form.close()}>
      <DialogContent className="w-[95vw] max-h-[calc(100dvh-2rem)] max-w-2xl lg:max-w-3xl overflow-y-auto rounded-[24px] border-slate-100 dark:border-slate-800 bg-white dark:bg-card p-4 sm:p-6">
        <DialogHeader className="gap-1 pb-1">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100 sm:text-lg">
            {isEditing ? <Edit2 className="h-5 w-5 text-blue-600 dark:text-blue-400" /> : <Plus className="h-5 w-5 text-blue-600 dark:text-blue-400" />}
            {isEditing ? "Chỉnh sửa kênh thông tin" : "Thêm Fanpage hữu ích mới"}
          </DialogTitle>
          <p className="text-[11px] font-medium leading-snug text-slate-400 dark:text-slate-400 sm:text-xs">
            {isEditing
              ? "Cập nhật lại các thông tin của liên kết để hiển thị chính xác nhất"
              : "Thêm fanpage, liên kết hữu ích để sinh viên mới dễ dàng theo dõi"}
          </p>
        </DialogHeader>

        <FanpageForm
          form={form.fanpage}
          isEditing={isEditing}
          isSubmitting={isSubmitting}
          onSubmit={onSubmitFanpage}
        />
      </DialogContent>
    </Dialog>
  );
}
