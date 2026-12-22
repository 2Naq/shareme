import { stripBasePath } from "@/lib/base-path";

// Danh sách các đường dẫn (Routes) TẮT tính năng bôi đen hiện thanh [Ghi chú | Lưu nhanh]
// và tắt nút "Ghi chú trang này".
//
// Quy ước cú pháp Pattern:
// - Khớp chính xác 1 trang: "/about", "/blog", "/tools" (không ảnh hưởng trang con /blog/bai-viet-a)
// - Khớp toàn bộ nhánh con (*): "/admin/*", "/blog/tags/*"
// - Khớp đại diện 1 cấp thư mục (* ở giữa): "/*/tags", "/*/tags/*", "/*/category/*"
// (Lưu ý: Không cần ghi tiền tố /shareme, hàm kiểm tra tự động chuẩn hóa bỏ /shareme, query ? và #hash).
export const NOTES_SELECTION_IGNORED_ROUTES: string[] = [
  // 1. Trang hệ thống, giới thiệu & pháp lý
  "/",
  "/about",
  "/admin",
  "/admin/*",
  "/notes",
  "/notes/*",
  "/privacy",
  "/terms",
  "/pwa",
  "/search",

  // 2. Trang danh mục tổng hợp / chỉ mục (chỉ bôi đen ghi chú khi đã vào đọc bài chi tiết)
  "/docs",
  "/tools",
  "/blog",
  "/blog/page/*",
  "/blog/authors",
  "/blog/authors/*",
  "/blog/tags",
  "/blog/tags/*",
  "/blog/archive",

  // 3. Trang lọc thẻ Tag & Category của 3 phân hệ tài liệu (plc, inverter, other)
  "/*/tags",
  "/*/tags/*",
  "/*/category/*",

  // Gợi ý: Nếu sau này muốn tắt bôi đen ghi chú trên toàn bộ 18 trang công cụ tính toán,
  // chỉ cần bỏ comment dòng dưới đây:
  // "/tools/*",
];

/**
 * Danh sách các đường dẫn ẨN luôn Bong bóng Trợ giúp góc phải dưới (nếu cần màn hình quản trị sạch sẽ).
 */
export const DOCK_BUBBLE_HIDDEN_ROUTES: string[] = ["/admin", "/admin/*"];

function normalizeRoutePath(rawPath: string): string {
  if (!rawPath) return "/";
  const withoutQueryOrHash = rawPath.split("?")[0].split("#")[0];
  const stripped = stripBasePath(withoutQueryOrHash) || "/";
  if (stripped.length > 1 && stripped.endsWith("/")) {
    return stripped.replace(/\/+$/, "");
  }
  return stripped;
}

function matchRoutePattern(cleanPath: string, pattern: string): boolean {
  const normPattern =
    pattern.length > 1 && pattern.endsWith("/")
      ? pattern.replace(/\/+$/, "")
      : pattern;

  if (!normPattern.includes("*")) {
    return cleanPath === normPattern;
  }

  const parts = normPattern.split("/").filter(Boolean);
  const regexParts = parts.map((seg, idx) => {
    if (seg === "*" && idx === parts.length - 1) {
      return ".+";
    }
    if (seg === "*") {
      return "[^/]+";
    }
    return seg.replace(/[.+?^${}()|[\]\\*]/g, (m) =>
      m === "*" ? "[^/]*" : `\\${m}`,
    );
  });

  return new RegExp(`^/${regexParts.join("/")}$`).test(cleanPath);
}

/**
 * Kiểm tra xem đường dẫn hiện tại có nằm trong danh sách ignore tính năng Ghi chú trang/bôi đen không.
 */
export function isNoteFeatureIgnoredRoute(rawPath: string): boolean {
  const cleanPath = normalizeRoutePath(rawPath);
  return NOTES_SELECTION_IGNORED_ROUTES.some((pattern) =>
    matchRoutePattern(cleanPath, pattern),
  );
}

/**
 * Kiểm tra xem đường dẫn hiện tại có ẩn luôn Bong bóng góc phải dưới không.
 */
export function isDockBubbleHiddenRoute(rawPath: string): boolean {
  const cleanPath = normalizeRoutePath(rawPath);
  return DOCK_BUBBLE_HIDDEN_ROUTES.some((pattern) =>
    matchRoutePattern(cleanPath, pattern),
  );
}
