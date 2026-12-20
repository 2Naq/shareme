"use client";

import { useEffect } from "react";
import { BASE_PATH } from "@/lib/base-path";

declare global {
  interface Window {
    deferredPrompt?: any;
  }
}

/**
 * Safely manages PWA install prompt, dynamic manifest switching (`all` | `docs` | `tools`),
 * and Service Worker registration in production ONLY (never on localhost per AGENTS.md Rule 2.B.7).
 */
export function PwaRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Sync dynamic `<link rel="manifest">` based on `?pwa=` or `localStorage['pwa-preference']`
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get("pwa");
    if (paramMode === "all" || paramMode === "docs" || paramMode === "tools") {
      try {
        localStorage.setItem("pwa-preference", paramMode);
      } catch {
        // Ignore storage quota errors
      }
    }

    let mode = paramMode || "all";
    if (!paramMode) {
      try {
        mode = localStorage.getItem("pwa-preference") || "all";
      } catch {
        mode = "all";
      }
    }

    const manifestFile =
      mode === "docs"
        ? "manifest-docs.json"
        : mode === "tools"
          ? "manifest-tools.json"
          : "manifest-all.json";

    const linkEl = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]',
    );
    if (linkEl) {
      linkEl.href = `${BASE_PATH}/${manifestFile}`;
    }

    // 2. Capture `beforeinstallprompt` globally for `/pwa` page
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.deferredPrompt = e;
      window.dispatchEvent(new Event("pwa-install-prompt-ready"));
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    // 3. Register Service Worker strictly in production (never on localhost)
    if ("serviceWorker" in navigator) {
      const host = window.location.hostname;
      const isLocalhost =
        host === "localhost" || host === "127.0.0.1" || host === "[::1]";

      if (isLocalhost) {
        navigator.serviceWorker.getRegistrations().then((regs) => {
          regs.forEach((reg) => reg.unregister());
        });
      } else {
        navigator.serviceWorker
          .register(`${BASE_PATH}/sw.js`, { scope: `${BASE_PATH}/` })
          .catch(() => {});
      }
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  return null;
}
