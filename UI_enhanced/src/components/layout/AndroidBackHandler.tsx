"use client";

import { useEffect, useRef } from "react";
import { App } from "@capacitor/app";
import type { PluginListenerHandle } from "@capacitor/core";
import { toast } from "sonner";
import { isNativeAndroid } from "@/lib/capacitor";

const EXIT_CONFIRM_WINDOW_MS = 2000;

export function AndroidBackHandler() {
  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    if (!isNativeAndroid()) {
      return;
    }

    let listenerHandle: PluginListenerHandle | null = null;
    let isMounted = true;

    App.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack && window.location.pathname !== "/") {
        window.history.back();
        return;
      }

      const now = Date.now();
      if (now - lastBackPressRef.current < EXIT_CONFIRM_WINDOW_MS) {
        void App.exitApp();
        return;
      }

      lastBackPressRef.current = now;
      toast("Nhấn quay lại lần nữa để thoát ứng dụng", {
        duration: EXIT_CONFIRM_WINDOW_MS,
      });
    }).then((handle) => {
      if (isMounted) {
        listenerHandle = handle;
      } else {
        void handle.remove();
      }
    });

    return () => {
      isMounted = false;
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, []);

  return null;
}
