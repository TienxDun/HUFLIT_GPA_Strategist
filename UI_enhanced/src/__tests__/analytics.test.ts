import { describe, expect, it } from "vitest";
import { shouldLoadCloudflareAnalytics } from "../components/layout/CloudflareAnalytics";

describe("shouldLoadCloudflareAnalytics", () => {
  it("allows production web hostnames", () => {
    expect(shouldLoadCloudflareAnalytics("tienxdun.github.io", false)).toBe(true);
  });

  it("blocks local browser hostnames and empty hostnames", () => {
    expect(shouldLoadCloudflareAnalytics("localhost", false)).toBe(false);
    expect(shouldLoadCloudflareAnalytics("127.0.0.1", false)).toBe(false);
    expect(shouldLoadCloudflareAnalytics("[::1]", false)).toBe(false);
    expect(shouldLoadCloudflareAnalytics("", false)).toBe(false);
    expect(shouldLoadCloudflareAnalytics("app.localhost", false)).toBe(false);
    expect(shouldLoadCloudflareAnalytics("my-pc.local", false)).toBe(false);
  });

  it("allows native Android Capacitor shell with custom hostname", () => {
    expect(shouldLoadCloudflareAnalytics("android.huflitgpa.app", true)).toBe(true);
  });
});
