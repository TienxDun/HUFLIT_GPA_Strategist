"use client";

import { useEffect } from "react";
import { isNativePlatform } from "../../lib/capacitor";

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/**
 * Determines whether Cloudflare Web Analytics should load for the current host.
 * Native Capacitor builds are always allowed (using their configured app hostname),
 * while browser local development hosts are excluded.
 */
export function shouldLoadCloudflareAnalytics(
  hostname: string,
  isNative: boolean
): boolean {
  if (isNative) {
    return true;
  }

  const host = hostname.trim().toLowerCase();
  if (!host || LOCAL_HOSTNAMES.has(host)) {
    return false;
  }

  return !host.endsWith(".localhost") && !host.endsWith(".local");
}

interface CloudflareAnalyticsProps {
  token: string;
}

/**
 * Injects the Cloudflare Web Analytics beacon script on production web hosts
 * and native mobile builds while skipping local browser hosts.
 */
export function CloudflareAnalytics({ token }: CloudflareAnalyticsProps) {
  useEffect(() => {
    if (!token) {
      return;
    }

    if (!shouldLoadCloudflareAnalytics(window.location.hostname, isNativePlatform())) {
      return;
    }

    if (document.querySelector('script[data-cf-beacon]')) {
      return;
    }

    const script = document.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.dataset.cfBeacon = JSON.stringify({ token });
    document.body.appendChild(script);
  }, [token]);

  return null;
}
