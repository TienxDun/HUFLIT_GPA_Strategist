const CACHE_TTL_SECONDS = 300; // 5 minutes
const REFRESH_CACHE_TTL_SECONDS = 60; // 1 minute
const TIMEZONE = "Asia/Ho_Chi_Minh";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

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

function getDateInVN(offsetDays = 0) {
  const now = new Date();
  const vnDate = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  vnDate.setUTCDate(vnDate.getUTCDate() + offsetDays);
  return vnDate.toISOString().slice(0, 10);
}

function parseGoatCounterStats(html) {
  const match = html.match(/data-stats="([^"]+)"/);
  if (!match) {
    throw new Error("Missing data-stats in GoatCounter response");
  }

  const decoded = match[1]
    .replace(/&#34;/g, '"')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

  const parsed = JSON.parse(decoded);
  if (!Array.isArray(parsed)) {
    throw new Error("Unexpected GoatCounter stats payload");
  }
  return parsed;
}

function toHourlyArray(hourlyRaw) {
  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    visits: Array.isArray(hourlyRaw) ? Number(hourlyRaw[hour]) || 0 : 0,
  }));
}

async function fetchGoatCounterData(env) {
  const site = (env.GOATCOUNTER_SITE || "tienxdun").trim();
  const startDate = (env.GOATCOUNTER_START_DATE || "2025-12-08").trim();
  const todayVN = getDateInVN(0);
  const yesterdayVN = getDateInVN(-1);

  const widgetUrl = `https://${site}.goatcounter.com/load-widget?widget=1&period-start=${encodeURIComponent(startDate)}&period-end=${encodeURIComponent(todayVN)}&group=day`;
  const totalUrl = `https://${site}.goatcounter.com/counter/TOTAL.json`;

  const [widgetRes, totalRes] = await Promise.all([
    fetch(widgetUrl, { headers: { Accept: "application/json" } }),
    fetch(totalUrl, { headers: { Accept: "application/json" } }).catch(() => null),
  ]);

  if (!widgetRes.ok) {
    throw new Error(`GoatCounter widget failed (${widgetRes.status})`);
  }

  const widgetJson = await widgetRes.json();
  const stats = parseGoatCounterStats(widgetJson.html || "");

  const daily = stats
    .filter((item) => item && typeof item.day === "string")
    .map((item) => ({
      date: item.day,
      visits: Number(item.daily) || 0,
      hourly: Array.from({ length: 24 }, (_, hour) =>
        Array.isArray(item.hourly) ? Number(item.hourly[hour]) || 0 : 0
      ),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const todayEntry = stats.find((item) => item.day === todayVN) || stats[stats.length - 1];
  const yesterdayEntry =
    stats.find((item) => item.day === yesterdayVN) ||
    (stats.length >= 2 ? stats[stats.length - 2] : null);

  let totalAllTime = 0;
  if (totalRes && totalRes.ok) {
    try {
      const totalJson = await totalRes.json();
      const digits = String(totalJson.count || totalJson.count_unique || "").replace(/\D/g, "");
      totalAllTime = Number(digits) || 0;
    } catch {
      totalAllTime = 0;
    }
  }

  if (!totalAllTime) {
    totalAllTime = daily.reduce((sum, item) => sum + item.visits, 0);
  }

  return {
    siteUrl: `https://${site}.goatcounter.com`,
    startDate,
    totalAllTime,
    daily,
    todayDate: todayEntry?.day || todayVN,
    yesterdayDate: yesterdayEntry?.day || yesterdayVN,
    todayHourly: toHourlyArray(todayEntry?.hourly),
    yesterdayHourly: toHourlyArray(yesterdayEntry?.hourly),
  };
}

const worker = {
  async fetch(request, env, ctx) {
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

    if (reqUrl.pathname !== "/" && reqUrl.pathname !== "/summary") {
      return jsonResponse({ error: "Not found" }, 404);
    }

    const forceRefresh = reqUrl.searchParams.get("refresh") === "1";
    const cache = typeof caches !== "undefined" ? caches.default : null;
    const cacheUrl = new URL(reqUrl.toString());
    cacheUrl.searchParams.delete("refresh");
    const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

    if (cache && !forceRefresh) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const goatcounter = await fetchGoatCounterData(env);

      const ttl = forceRefresh ? REFRESH_CACHE_TTL_SECONDS : CACHE_TTL_SECONDS;
      const response = jsonResponse(
        {
          generatedAt: new Date().toISOString(),
          timezone: TIMEZONE,
          goatcounter,
        },
        200,
        {
          "Cache-Control": `public, max-age=${ttl}, s-maxage=${ttl}`,
        }
      );

      if (cache && request.method === "GET") {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }

      return response;
    } catch (error) {
      return jsonResponse(
        {
          error: "Failed to load analytics summary",
          detail: error instanceof Error ? error.message : "Unknown error",
        },
        502,
        { "Cache-Control": "no-store" }
      );
    }
  },
};

export default worker;
