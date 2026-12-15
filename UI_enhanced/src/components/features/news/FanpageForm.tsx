"use client";

import { AlignLeft, FileText, Link2 } from "lucide-react";

import { FANPAGE_CATEGORIES } from "./news-constants";
import { MultiChoiceGrid, SubmitButton, TextareaField, TextInputField } from "./FormFields";
import { type FanpageCategory } from "./news-types";
import { type FanpageFormState } from "./useFanpageForm";

export function FanpageForm({
  form,
  isEditing,
  isSubmitting,
  onSubmit,
}: {
  form: FanpageFormState["fanpage"];
  isEditing: boolean;
  isSubmitting: boolean;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-2">
      <TextInputField
        id="page-name"
        label="Tên Fanpage / Liên kết *"
        icon={<FileText className="h-4 w-4" />}
        required
        placeholder="Ví dụ: Đoàn - Hội Khoa Công nghệ thông tin..."
        value={form.name}
        onChange={form.setName}
      />
      <TextInputField
        id="page-url"
        label="Đường dẫn liên kết (Facebook URL) *"
        icon={<Link2 className="h-4 w-4" />}
        type="url"
        required
        placeholder="https://www.facebook.com/..."
        value={form.url}
        onChange={form.setUrl}
      />
      <MultiChoiceGrid
        className="md:col-span-2"
        label="Phân loại liên kết"
        columnsClassName="grid-cols-2 sm:grid-cols-5"
        itemClassName="px-2 text-xs font-bold"
        items={FANPAGE_CATEGORIES}
        selected={form.category}
        onSelect={(category) => form.setCategory(category as FanpageCategory[])}
      />
      <TextareaField
        className="md:col-span-2"
        id="page-desc"
        label="Mô tả ngắn"
        icon={<AlignLeft className="h-4 w-4" />}
        rows={3}
        placeholder="Nhập mô tả ngắn về kênh thông tin này..."
        value={form.description}
        onChange={form.setDescription}
      />
      <SubmitButton
        className="md:col-span-2"
        isSubmitting={isSubmitting}
        loadingText={isEditing ? "Đang cập nhật..." : "Đang lưu liên kết..."}
        text={isEditing ? "Cập nhật liên kết" : "Lưu liên kết"}
      />
    </form>
  );
}
