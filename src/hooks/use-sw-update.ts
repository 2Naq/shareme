"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { BASE_PATH } from "@/lib/base-path";

export interface VersionPayload {
  version: string;
  version_name: string;
  updated_at?: string;
}

const BUNDLED_VERSION_NAME =
  process.env.NEXT_PUBLIC_APP_VERSION_NAME || "2.0.0";
const BUNDLED_NUMERIC_VERSION =
  process.env.NEXT_PUBLIC_APP_VERSION || "2.0.0.0";

export async function fetchRemoteVersionInfo(): Promise<VersionPayload | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch(`${BASE_PATH}/version.json?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as VersionPayload;
    if (data && (data.version_name || data.version)) {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns the live application version for UI display (Sidebar, Footer, etc.).
 * Starts from the build-time env var (`NEXT_PUBLIC_APP_VERSION_NAME`) so there is no
 * hydration mismatch, and refreshes from `/shareme/version.json` in dev / on demand.
 */
export function useAppVersion() {
  const [versionName, setVersionName] = useState<string>(BUNDLED_VERSION_NAME);
  const [numericVersion, setNumericVersion] = useState<string>(
    BUNDLED_NUMERIC_VERSION,
  );

  const refresh = useCallback(async () => {
    const remote = await fetchRemoteVersionInfo();
    if (remote?.version_name) {
      setVersionName(remote.version_name);
    }
    if (remote?.version) {
      setNumericVersion(remote.version);
    }
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      refresh();
      const onFocus = () => {
        refresh();
      };
      window.addEventListener("focus", onFocus);
      return () => window.removeEventListener("focus", onFocus);
    }
  }, [refresh]);

  return {
    bundledVersionName: BUNDLED_VERSION_NAME,
    versionName,
    numericVersion,
    refresh,
  };
}

/**
 * Detects and manages User-driven PWA Service Worker updates + live `version.json` comparison.
 */
export function useServiceWorkerUpdate() {
  const [hasUpdate, setHasUpdate] = useState(false);
  const [updateType, setUpdateType] = useState<"auto" | "manual">("auto");
  const [isChecking, setIsChecking] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [latestVersion, setLatestVersion] = useState<string | null>(null);

  const currentVersion = BUNDLED_VERSION_NAME;
  const waitingSwRef = useRef<ServiceWorker | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    function trackInstalling(sw: ServiceWorker) {
      sw.addEventListener("statechange", () => {
        if (
          sw.state === "installed" &&
          "serviceWorker" in navigator &&
          navigator.serviceWorker.controller
        ) {
          waitingSwRef.current = sw;
          setDismissed(false);
          setUpdateType("auto");
          setHasUpdate(true);
          fetchRemoteVersionInfo().then((remote) => {
            if (remote?.version_name) {
              setLatestVersion(remote.version_name);
            }
          });
        }
      });
    }

    function handleRegistration(registration: ServiceWorkerRegistration) {
      if (!registration) return;
      registrationRef.current = registration;

      if (registration.waiting) {
        waitingSwRef.current = registration.waiting;
        setUpdateType("auto");
        setHasUpdate(true);
        fetchRemoteVersionInfo().then((remote) => {
          if (remote?.version_name) {
            setLatestVersion(remote.version_name);
          }
        });
        return;
      }

      if (registration.installing) {
        trackInstalling(registration.installing);
      }

      registration.addEventListener("updatefound", () => {
        const newSw = registration.installing;
        if (newSw) {
          trackInstalling(newSw);
        }
      });
    }

    function onSwRegistered(e: Event) {
      const custom = e as CustomEvent<ServiceWorkerRegistration>;
      if (custom.detail) {
        handleRegistration(custom.detail);
      }
    }

    async function onManualCheck() {
      setDismissed(false);
      setIsChecking(true);
      setUpdateType(waitingSwRef.current ? "auto" : "manual");
      setHasUpdate(true);

      if (registrationRef.current) {
        registrationRef.current.update().catch(() => {});
      }

      const remote = await fetchRemoteVersionInfo();
      if (remote?.version_name) {
        setLatestVersion(remote.version_name);
        if (remote.version_name !== currentVersion || waitingSwRef.current) {
          setUpdateType("auto");
        }
      }
      setIsChecking(false);
    }

    if ("serviceWorker" in navigator && window.__swRegistration) {
      handleRegistration(window.__swRegistration);
    }

    window.addEventListener("sw-registered", onSwRegistered);
    window.addEventListener("pwa-manual-update-check", onManualCheck);

    return () => {
      window.removeEventListener("sw-registered", onSwRegistered);
      window.removeEventListener("pwa-manual-update-check", onManualCheck);
    };
  }, [currentVersion]);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    setUpdateProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 10;
      if (progress >= 90) {
        progress = 90;
        clearInterval(interval);
      }
      setUpdateProgress(Math.min(Math.round(progress), 90));
    }, 120);

    let reloaded = false;
    const reloadOnce = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };

    try {
      if ("caches" in window) {
        const cacheKeys = await window.caches.keys();
        await Promise.all(cacheKeys.map((key) => window.caches.delete(key)));
      }

      const waitingSw =
        waitingSwRef.current || registrationRef.current?.waiting || null;
      if (waitingSw && "serviceWorker" in navigator) {
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => {
            clearInterval(interval);
            setUpdateProgress(100);
            setTimeout(reloadOnce, 200);
          },
          { once: true },
        );
        waitingSw.postMessage({ type: "SKIP_WAITING" });
      }
    } catch (err) {
      console.error("Error clearing caches during update:", err);
    }

    clearInterval(interval);
    setUpdateProgress(100);
    setTimeout(reloadOnce, 450);
  }, []);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  const hasNewerVersion = Boolean(
    latestVersion && latestVersion !== currentVersion,
  );

  return {
    hasUpdate: hasUpdate && !dismissed,
    updateType,
    isChecking,
    isUpdating,
    updateProgress,
    currentVersion,
    latestVersion,
    hasNewerVersion,
    applyUpdate,
    dismissUpdate,
  };
}
