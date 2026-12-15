"use client";

import { useState } from "react";

import { type FanpageItem } from "@/lib/api/news";

import { type FanpageCategory } from "./news-types";

export function useFanpageForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fanpageName, setFanpageName] = useState("");
  const [fanpageUrl, setFanpageUrl] = useState("");
  const [fanpageCategory, setFanpageCategory] = useState<FanpageCategory[]>(["school"]);
  const [fanpageDescription, setFanpageDescription] = useState("");

  const close = () => {
    setIsOpen(false);
    setEditingId(null);
    setFanpageName("");
    setFanpageUrl("");
    setFanpageCategory(["school"]);
    setFanpageDescription("");
  };

  const openCreate = () => {
    setIsOpen(true);
  };

  const openFanpageEdit = (page: FanpageItem) => {
    setEditingId(page.id);
    setFanpageName(page.name);
    setFanpageUrl(page.url);
    setFanpageCategory(page.category);
    setFanpageDescription(page.description);
    setIsOpen(true);
  };

  return {
    isOpen,
    editingId,
    fanpage: {
      name: fanpageName,
      setName: setFanpageName,
      url: fanpageUrl,
      setUrl: setFanpageUrl,
      category: fanpageCategory,
      setCategory: setFanpageCategory,
      description: fanpageDescription,
      setDescription: setFanpageDescription,
    },
    close,
    openCreate,
    openFanpageEdit,
  };
}

export type FanpageFormState = ReturnType<typeof useFanpageForm>;
