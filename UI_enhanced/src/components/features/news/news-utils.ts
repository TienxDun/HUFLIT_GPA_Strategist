import React from "react";

import { PRESET_THUMBNAILS, URL_PREVIEW_STYLES } from "./news-constants";

export function getUrlPreview(url: string) {
  const fallback = {
    host: "liên kết nguồn",
    label: "Website",
    tone: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700",
    accent: "from-slate-700/80 to-slate-500/65",
  };

  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const style = URL_PREVIEW_STYLES.find((item) =>
      item.match.some((domain) => host.includes(domain))
    );

    return {
      host,
      label: style?.label || fallback.label,
      tone: style?.tone || fallback.tone,
      accent: style?.accent || fallback.accent,
    };
  } catch {
    return fallback;
  }
}

export function getEmbeddedImageUrl(url: string, fallbackUrl: string = PRESET_THUMBNAILS[3].url) {
  try {
    const parsed = new URL(url);

    if (/\.(avif|gif|jpe?g|png|webp)$/i.test(parsed.pathname)) {
      return url;
    }

    const youtubeId = parsed.hostname.includes("youtu.be")
      ? parsed.pathname.split("/").filter(Boolean)[0]
      : parsed.searchParams.get("v");

    if (youtubeId) {
      return `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    }

    // Facebook URLs: Extract username/ID to fetch their public profile picture directly
    if (parsed.hostname.includes("facebook.com") || parsed.hostname.includes("fb.watch")) {
      if (parsed.pathname === "/profile.php") {
        const id = parsed.searchParams.get("id");
        if (id) return `https://graph.facebook.com/${id}/picture?type=large`;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const ignoreWords = ["groups", "events", "share", "sharer", "people", "pages", "permalink.php"];
      
      if (parts.length > 0 && !ignoreWords.includes(parts[0])) {
        return `https://graph.facebook.com/${parts[0]}/picture?type=large`;
      }
      
      return fallbackUrl;
    }

    return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=900`;
  } catch {
    return fallbackUrl;
  }
}

export function getFanpageAvatarUrl(
  url: string,
  fallbackUrl: string = PRESET_THUMBNAILS[3].url,
  proxyBaseUrl: string = process.env.NEXT_PUBLIC_AVATAR_PROXY_URL ?? ""
) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return fallbackUrl;
    }

    if (/\.(avif|gif|jpe?g|png|webp)$/i.test(parsed.pathname)) {
      return url;
    }

    const host = parsed.hostname.toLowerCase();
    const isFacebook =
      host === "facebook.com" ||
      host.endsWith(".facebook.com") ||
      host === "fb.watch" ||
      host.endsWith(".fb.watch");

    if (isFacebook) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      const nonAvatarSegments = ["groups", "events", "sharer", "people", "pages", "permalink.php"];

      if (parsed.pathname === "/profile.php") {
        const id = parsed.searchParams.get("id");
        if (!id) return fallbackUrl;
        const cleanProxy = proxyBaseUrl.trim().replace(/\/+$/, "");
        return cleanProxy
          ? `${cleanProxy}/?url=${encodeURIComponent(url)}`
          : `https://graph.facebook.com/${encodeURIComponent(id)}/picture?type=large`;
      }

      if (parts.length === 0 || nonAvatarSegments.includes(parts[0])) {
        return fallbackUrl;
      }

      const cleanProxy = proxyBaseUrl.trim().replace(/\/+$/, "");
      if (cleanProxy) {
        return `${cleanProxy}/?url=${encodeURIComponent(url)}`;
      }

      if (parts[0] === "share") {
        return fallbackUrl;
      }

      return `https://graph.facebook.com/${encodeURIComponent(parts[0])}/picture?type=large`;
    }

    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=128`;
  } catch {
    return fallbackUrl;
  }
}

export function getThumbnailUrl(type: string, customUrl: string) {
  if (type === "custom") {
    return customUrl.trim() || PRESET_THUMBNAILS[0].url;
  }

  return PRESET_THUMBNAILS.find((thumbnail) => thumbnail.id === type)?.url || PRESET_THUMBNAILS[0].url;
}

export function formatDisplayDate(value?: string) {
  if (!value) return "";

  const parsed = parseVietnameseDate(value);
  if (!parsed) return value;

  const diffMs = Date.now() - parsed.getTime();
  if (diffMs >= 0) {
    const diffMinutes = Math.floor(diffMs / 60000);
    if (diffMinutes < 1) return "Vừa cập nhật";
    if (diffMinutes < 60) return `${diffMinutes} phút trước`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} ngày trước`;
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parsed);
}

export function countByCategory<T extends { category: string | string[] }>(items: T[]) {
  const counts: Record<string, number> = { all: items.length };
  for (const item of items) {
    const cats = Array.isArray(item.category) ? item.category : [item.category];
    for (const cat of cats) {
      if (cat) {
        counts[cat] = (counts[cat] || 0) + 1;
      }
    }
  }
  return counts;
}

export function openExternalUrl(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export function openOnKeyboard(event: React.KeyboardEvent, url: string) {
  if (event.key !== "Enter" && event.key !== " ") return;

  event.preventDefault();
  openExternalUrl(url);
}

function parseVietnameseDate(value: string) {
  const match = value
    .trim()
    .match(/^(?:(\d{1,2}):(\d{2})(?::(\d{2}))?\s+)?(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (!match) {
    const parsed = new Date(value.trim());
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const [, hour = "0", minute = "0", second = "0", day, month, year] = match;
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second)
  );
}
