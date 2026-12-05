import { Capacitor } from "@capacitor/core";

/**
 * Returns true when running inside a native Capacitor container (Android/iOS),
 * and false in standard web browsers, SSR, or Node test environments.
 */
export function isNativePlatform(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return Capacitor.isNativePlatform();
}

/**
 * Returns true only when running inside the native Android Capacitor shell.
 */
export function isNativeAndroid(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}
