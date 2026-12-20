"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LEGACY_HASH_TOOL_ALIASES } from "@/lib/tools-registry";

/**
 * Preserves 100% compatibility with legacy Vite HashRouter bookmarks & QR labels:
 * e.g. `/shareme/tools/#/tools/servo-axis-calculator?s=...`
 *   -> `/tools/servo-axis-calculator?s=...`
 */
export function HashRedirectShim() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleHash = () => {
      const rawHash = window.location.hash;
      if (!rawHash || !rawHash.startsWith("#/")) return;

      const withoutHash = rawHash.slice(1); // `/tools/analog-scaling?s=...` or `/`
      const [rawPath, rawQuery] = withoutHash.split("?");
      const cleanPath = rawPath.replace(/\/+$/, "");

      if (!cleanPath || cleanPath === "" || cleanPath === "/tools") {
        return;
      }

      const match = cleanPath.match(/^\/(?:tools\/)?([a-zA-Z0-9_-]+)$/);
      if (match) {
        const rawSlug = match[1];
        const canonicalSlug = LEGACY_HASH_TOOL_ALIASES[rawSlug] || rawSlug;
        const nextUrl = `/tools/${canonicalSlug}${rawQuery ? `?${rawQuery}` : ""}`;
        router.replace(nextUrl);
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [router]);

  return null;
}
