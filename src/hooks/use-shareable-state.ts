"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { decodeShareState, encodeShareState } from "@/lib/share-state";

export function useShareableState<T extends Record<string, any>>(
  defaults: T,
  {
    param = "s",
    debounceMs = 400,
  }: { param?: string; debounceMs?: number } = {},
) {
  const [state, setStateRaw] = useState<T>(() => ({ ...defaults }));
  const hydratedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Hydrate from URL query (`?s=...` or legacy `#...?s=...`) on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const searchParams = new URLSearchParams(window.location.search);
    let encoded = searchParams.get(param);
    if (!encoded && window.location.hash.includes("?")) {
      const hashQuery = new URLSearchParams(
        window.location.hash.split("?")[1] || "",
      );
      encoded = hashQuery.get(param);
    }
    if (encoded) {
      setStateRaw(decodeShareState(encoded, defaults));
    }
    hydratedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setState = useCallback((updater: T | ((prev: T) => T)) => {
    setStateRaw((prev) =>
      typeof updater === "function"
        ? (updater as (prev: T) => T)(prev)
        : updater,
    );
  }, []);

  // Sync diff state back to clean URL query string
  useEffect(() => {
    if (!hydratedRef.current || typeof window === "undefined") return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const encoded = encodeShareState(state, defaults);
      if ((params.get(param) || "") === encoded) return;
      if (encoded) params.set(param, encoded);
      else params.delete(param);
      const search = params.toString();
      const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}`;
      window.history.replaceState(null, "", nextUrl);
    }, debounceMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const encoded = encodeShareState(state, defaults);
    return `${window.location.origin}${window.location.pathname}${encoded ? `?${param}=${encoded}` : ""}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, param]);

  const copyShareLink = useCallback(async () => {
    if (typeof window === "undefined") return "";
    const encoded = encodeShareState(stateRef.current, defaults);
    const url = `${window.location.origin}${window.location.pathname}${encoded ? `?${param}=${encoded}` : ""}`;
    if (!navigator.clipboard?.writeText) {
      toast.error("Trình duyệt không hỗ trợ sao chép.");
      return url;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Đã sao chép link chia sẻ cấu hình!");
    } catch {
      toast.error("Sao chép thất bại!");
    }
    return url;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [param]);

  const resetState = useCallback(
    () => setStateRaw({ ...defaults }),
    [defaults],
  );

  return { state, setState, shareUrl, copyShareLink, resetState };
}
