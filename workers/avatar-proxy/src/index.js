const IMAGE_CACHE_TTL_SECONDS = 86400; // 24 hours
const ERROR_CACHE_TTL_SECONDS = 3600; // 1 hour
const MAX_SHARE_HTML_BYTES = 256 * 1024;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const BLOCKED_FACEBOOK_SEGMENTS = new Set([
  "groups",
  "events",
  "sharer",
  "people",
  "pages",
  "permalink.php",
]);

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function isPrivateOrLocalHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "::1" ||
    host.startsWith("fe80:") ||
    host.startsWith("fc") ||
    host.startsWith("fd")
  ) {
    return true;
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;

  const [, a, b] = ipv4.map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function parseSafeTargetUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (isPrivateOrLocalHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isFacebookHost(hostname) {
  const host = hostname.toLowerCase();
  return (
    host === "facebook.com" ||
    host.endsWith(".facebook.com") ||
    host === "fb.watch" ||
    host.endsWith(".fb.watch")
  );
}

function extractFacebookIdentifier(parsed) {
  if (parsed.pathname === "/profile.php") {
    const id = parsed.searchParams.get("id");
    return id ? { type: "id", value: id } : null;
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  if (parts.length === 0) return null;

  if (parts[0] === "share") {
    return { type: "share" };
  }
  if (BLOCKED_FACEBOOK_SEGMENTS.has(parts[0])) {
    return null;
  }

  return { type: "id", value: parts[0] };
}

async function readHeadLimited(response, maxBytes) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";

  try {
    while (total < maxBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      text += decoder.decode(value, { stream: true });
      if (text.includes("</head>")) break;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  return text;
}

function decodeHtmlAttr(value) {
  return value.replace(/&amp;/g, "&");
}

async function resolveFacebookShareImage(shareUrl) {
  const res = await fetch(shareUrl, {
    redirect: "follow",
    headers: {
      "User-Agent": BROWSER_USER_AGENT,
      Accept: "text/html,application/xhtml+xml",
    },
  });

  if (!res.ok) return null;

  const finalParsed = parseSafeTargetUrl(res.url);
  if (finalParsed && isFacebookHost(finalParsed.hostname)) {
    const resolved = extractFacebookIdentifier(finalParsed);
    if (resolved?.type === "id") {
      await res.body?.cancel().catch(() => {});
      return `https://graph.facebook.com/${encodeURIComponent(resolved.value)}/picture?type=large`;
    }
  }

  const htmlHead = await readHeadLimited(res, MAX_SHARE_HTML_BYTES);
  const ogMatch =
    htmlHead.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    htmlHead.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);

  return ogMatch ? decodeHtmlAttr(ogMatch[1]) : null;
}

async function fetchImageStreamResponse(imageUrl) {
  const originRes = await fetch(imageUrl, {
    redirect: "follow",
    headers: {
      "User-Agent": BROWSER_USER_AGENT,
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
  });

  const contentType = originRes.headers.get("content-type") || "";
  if (!originRes.ok || !contentType.toLowerCase().startsWith("image/")) {
    await originRes.body?.cancel().catch(() => {});
    return null;
  }

  return new Response(originRes.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": `public, max-age=${IMAGE_CACHE_TTL_SECONDS}, s-maxage=${IMAGE_CACHE_TTL_SECONDS}`,
      "Cross-Origin-Resource-Policy": "cross-origin",
      "X-Content-Type-Options": "nosniff",
      ...CORS_HEADERS,
    },
  });
}

async function resolveAvatarResponse(targetUrl) {
  if (isFacebookHost(targetUrl.hostname)) {
    const extracted = extractFacebookIdentifier(targetUrl);
    if (!extracted) {
      return null;
    }

    let imageUrl = null;
    if (extracted.type === "id") {
      imageUrl = `https://graph.facebook.com/${encodeURIComponent(extracted.value)}/picture?type=large`;
    } else if (extracted.type === "share") {
      imageUrl = await resolveFacebookShareImage(targetUrl.toString());
    }

    if (!imageUrl) {
      return null;
    }

    return fetchImageStreamResponse(imageUrl);
  }

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(targetUrl.hostname)}&sz=128`;
  return fetchImageStreamResponse(faviconUrl);
}

const worker = {
  async fetch(request, _env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const reqUrl = new URL(request.url);
    if (reqUrl.pathname === "/health") {
      return jsonResponse({ ok: true });
    }

    const rawTarget = reqUrl.searchParams.get("url");
    if (!rawTarget) {
      return jsonResponse({ error: "Missing url query parameter" }, 400);
    }

    const targetUrl = parseSafeTargetUrl(rawTarget);
    if (!targetUrl) {
      return jsonResponse({ error: "Invalid target URL" }, 400);
    }

    const cache = typeof caches !== "undefined" ? caches.default : null;
    const cacheKey = new Request(reqUrl.toString(), { method: "GET" });

    if (cache) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const avatarResponse = await resolveAvatarResponse(targetUrl);
      if (!avatarResponse) {
        return jsonResponse(
          { error: "Avatar unavailable" },
          404,
          { "Cache-Control": `public, max-age=${ERROR_CACHE_TTL_SECONDS}` }
        );
      }

      if (cache && request.method === "GET") {
        ctx.waitUntil(cache.put(cacheKey, avatarResponse.clone()));
      }

      return avatarResponse;
    } catch {
      return jsonResponse(
        { error: "Upstream fetch failed" },
        502,
        { "Cache-Control": "no-store" }
      );
    }
  },
};

export default worker;
