import { describe, expect, it, vi, afterEach } from "vitest";
import { Capacitor } from "@capacitor/core";
import { isNativeAndroid, isNativePlatform } from "../lib/capacitor";

describe("capacitor platform helpers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns false in non-browser environment (SSR / Node)", () => {
    vi.stubGlobal("window", undefined);

    expect(isNativePlatform()).toBe(false);
    expect(isNativeAndroid()).toBe(false);
  });

  it("returns false when running in standard web browser", () => {
    vi.stubGlobal("window", {});
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(false);
    vi.spyOn(Capacitor, "getPlatform").mockReturnValue("web");

    expect(isNativePlatform()).toBe(false);
    expect(isNativeAndroid()).toBe(false);
  });

  it("returns true for native Android shell", () => {
    vi.stubGlobal("window", {});
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    vi.spyOn(Capacitor, "getPlatform").mockReturnValue("android");

    expect(isNativePlatform()).toBe(true);
    expect(isNativeAndroid()).toBe(true);
  });

  it("returns true for isNativePlatform and false for isNativeAndroid on iOS", () => {
    vi.stubGlobal("window", {});
    vi.spyOn(Capacitor, "isNativePlatform").mockReturnValue(true);
    vi.spyOn(Capacitor, "getPlatform").mockReturnValue("ios");

    expect(isNativePlatform()).toBe(true);
    expect(isNativeAndroid()).toBe(false);
  });
});
