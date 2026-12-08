import { describe, expect, it } from "vitest";

import { getFanpageAvatarUrl } from "../../../components/features/news/news-utils";

const FALLBACK = "https://example.com/fallback.jpg";
const PROXY = "https://huflit-avatar-proxy.example.workers.dev/";

describe("getFanpageAvatarUrl", () => {
  it("routes Facebook page URLs through the Cloudflare Worker proxy when configured", () => {
    const url = "https://www.facebook.com/ICC.HUFLIT";
    expect(getFanpageAvatarUrl(url, FALLBACK, PROXY)).toBe(
      `https://huflit-avatar-proxy.example.workers.dev/?url=${encodeURIComponent(url)}`
    );
  });

  it("supports Facebook share links and profile.php?id=... via proxy", () => {
    const shareUrl = "https://www.facebook.com/share/17xfkcxm7T/";
    expect(getFanpageAvatarUrl(shareUrl, FALLBACK, PROXY)).toBe(
      `https://huflit-avatar-proxy.example.workers.dev/?url=${encodeURIComponent(shareUrl)}`
    );

    const profileUrl = "https://www.facebook.com/profile.php?id=100063890987619";
    expect(getFanpageAvatarUrl(profileUrl, FALLBACK, PROXY)).toBe(
      `https://huflit-avatar-proxy.example.workers.dev/?url=${encodeURIComponent(profileUrl)}`
    );
  });

  it("falls back directly for Facebook groups or share links when no proxy is configured", () => {
    expect(
      getFanpageAvatarUrl("https://www.facebook.com/groups/huflitconfessions.official", FALLBACK, PROXY)
    ).toBe(FALLBACK);

    expect(
      getFanpageAvatarUrl("https://www.facebook.com/share/17xfkcxm7T/", FALLBACK, "")
    ).toBe(FALLBACK);

    expect(
      getFanpageAvatarUrl("https://www.facebook.com/ICC.HUFLIT", FALLBACK, "")
    ).toBe("https://graph.facebook.com/ICC.HUFLIT/picture?type=large");
  });

  it("uses Google high-res favicon for non-Facebook websites and preserves direct images", () => {
    expect(getFanpageAvatarUrl("https://careerhub.huflit.edu.vn", FALLBACK, PROXY)).toBe(
      "https://www.google.com/s2/favicons?domain=careerhub.huflit.edu.vn&sz=128"
    );

    const directImg = "https://cdn.example.com/logo.png";
    expect(getFanpageAvatarUrl(directImg, FALLBACK, PROXY)).toBe(directImg);
  });
});
