import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { decodeShareState, encodeShareState } from "@/lib/share-state";

/**
 * Hook dùng chung: đồng bộ state của công cụ với URL để CHIA SẺ qua link.
 *
 * - Link dạng: `/#/tools/<tool>?s=<base64url>` (HashRouter).
 * - Chỉ ghi các giá trị khác `defaults` → link ngắn.
 * - Tự khôi phục state khi mở link; giá trị lạ/sai kiểu bị bỏ qua.
 *
 * @example
 * const { state, setState, copyShareLink, resetState } = useShareableState(DEFAULT_CONFIG);
 * // setState((prev) => ({ ...prev, moveDistance: 200 }))
 *
 * @param {Object} defaults  Giá trị mặc định (phẳng, JSON-serializable). Nên khai báo ở ngoài component.
 * @param {Object} [options]
 * @param {string} [options.param="s"]       Tên query param.
 * @param {number} [options.debounceMs=400]  Độ trễ ghi URL.
 */
export function useShareableState(defaults, { param = "s", debounceMs = 400 } = {}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [state, setStateRaw] = useState(() => {
    const params = new URLSearchParams(location.search);
    return decodeShareState(params.get(param), defaults);
  });

  const timerRef = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const setState = useCallback((updater) => {
    setStateRaw((prev) => (typeof updater === "function" ? updater(prev) : updater));
  }, []);

  // Ghi state vào URL (debounce, replace để không làm đầy lịch sử trình duyệt)
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const params = new URLSearchParams(window.location.hash.split("?")[1] || "");
      const encoded = encodeShareState(state, defaults);
      // Không điều hướng nếu URL đã khớp (tránh re-render thừa khi mở trang lần đầu)
      if ((params.get(param) || "") === encoded) return;
      if (encoded) params.set(param, encoded);
      else params.delete(param);
      const search = params.toString();
      navigate(
        { pathname: location.pathname, search: search ? `?${search}` : "" },
        { replace: true },
      );
    }, debounceMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const shareUrl = useMemo(() => {
    const base = typeof window !== "undefined" ? window.location.href.split("#")[0] : "";
    const encoded = encodeShareState(state, defaults);
    return `${base}#${location.pathname}${encoded ? `?${param}=${encoded}` : ""}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, location.pathname, param]);

  const copyShareLink = useCallback(async () => {
    const base = window.location.href.split("#")[0];
    const encoded = encodeShareState(stateRef.current, defaults);
    const url = `${base}#${window.location.hash.split("?")[0].replace(/^#/, "")}${
      encoded ? `?${param}=${encoded}` : ""
    }`;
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

  const resetState = useCallback(() => setStateRaw({ ...defaults }), [defaults]);

  return { state, setState, shareUrl, copyShareLink, resetState };
}
