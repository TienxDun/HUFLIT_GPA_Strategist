import React from "react";

import { FANPAGE_THUMBNAILS } from "./news-constants";

export function getFanpageAvatarUrl(
  url: string,
  fallbackUrl: string = FANPAGE_THUMBNAILS.other,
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
