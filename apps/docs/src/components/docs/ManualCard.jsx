import React, { useState, useMemo } from "react";
import Link from "@docusaurus/Link";
import {
  ArrowUpRight,
  BookMarked,
  FileText,
  ChevronDown,
  ListTree,
  CornerDownRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDeviceCategoryIcon } from "./categoryIcons";
import { cn } from "@/lib/utils";

/**
 * Thẻ hiển thị 1 Bộ Tài Liệu Mục Tổng (Manual Root) — dùng chung cho
 * cả màn hình chi tiết Hãng và màn hình Kết quả tìm kiếm.
 */
export default function ManualCard({
  manual,
  showBrandBadge = false,
  onClickBrand,
  highlightQuery = "",
}) {
  const [tocOpen, setTocOpen] = useState(false);
  const DeviceIcon = getDeviceCategoryIcon(manual.deviceCategoryId);
  const hasChapters =
    Array.isArray(manual.chapters) && manual.chapters.length > 0;

  // Khi đang tìm kiếm, gợi ý thẳng các chương con khớp từ khóa bên trong bộ Manual lớn
  const matchedChapters = useMemo(() => {
    const q = highlightQuery.trim().toLowerCase();
    if (!q || !Array.isArray(manual.searchableChapters)) return [];
    return manual.searchableChapters
      .filter(
        (ch) =>
          ch.label?.toLowerCase().includes(q) ||
          ch.title?.toLowerCase().includes(q),
      )
      .slice(0, 3);
  }, [highlightQuery, manual.searchableChapters]);

  const scaleLabel = manual.isSeries
    ? manual.totalPages > manual.chapterCount + 1
      ? `Sổ tay · ${manual.chapterCount} chương (${manual.totalPages} bài)`
      : `Sổ tay · ${manual.chapterCount} chuyên đề`
    : "Tài liệu tra cứu";

  return (
    <article className="border-border/80 bg-card text-card-foreground hover:border-foreground/25 flex flex-col justify-between rounded-2xl border p-5 shadow-2xs transition-all duration-200 hover:shadow-sm">
      <div className="space-y-3">
        {/* Hàng nhãn phân loại trên cùng */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {showBrandBadge && (
              <button
                type="button"
                onClick={() => onClickBrand?.(manual.brandId)}
                className="border-border bg-muted hover:bg-accent text-foreground cursor-pointer rounded-md border border-solid px-2 py-0.5 text-xs font-bold transition-colors"
                title={`Xem toàn bộ tài liệu hãng ${manual.brandName}`}
              >
                {manual.brandName}
              </button>
            )}

            <Badge variant="secondary" className="gap-1 font-medium">
              <DeviceIcon className="size-3" />
              <span>{manual.deviceCategoryLabel}</span>
            </Badge>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
              manual.isSeries
                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-border bg-muted/50 text-muted-foreground",
            )}
          >
            {manual.isSeries ? (
              <BookMarked className="size-3" />
            ) : (
              <FileText className="size-3" />
            )}
            <span>{scaleLabel}</span>
          </span>
        </div>

        {/* Tiêu đề & Mô tả mục tổng */}
        <div className="space-y-1.5">
          <h3 className="m-0 text-base leading-snug font-bold sm:text-lg">
            <Link
              to={manual.permalink}
              className="text-foreground hover:text-link no-underline transition-colors hover:no-underline"
            >
              {manual.title}
            </Link>
          </h3>
          <p className="text-muted-foreground m-0 line-clamp-2 text-xs leading-relaxed sm:text-sm">
            {manual.description}
          </p>
        </div>

        {/* Tags kỹ thuật */}
        {manual.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {manual.tags.map((tag) => (
              <span
                key={tag}
                className="border-border/70 bg-muted/35 text-muted-foreground rounded-md border px-2 py-0.5 font-mono text-[11px]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Gợi ý chương khớp trực tiếp khi người dùng gõ từ khóa tìm kiếm */}
        {matchedChapters.length > 0 && (
          <div className="border-border/70 bg-muted/30 space-y-1.5 rounded-xl border p-3">
            <div className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Chương khớp từ khóa trong bộ manual này:
            </div>
            <div className="flex flex-col gap-1">
              {matchedChapters.map((ch) => (
                <Link
                  key={ch.permalink}
                  to={ch.permalink}
                  className="text-foreground hover:text-link inline-flex items-center gap-1.5 text-xs font-medium no-underline hover:no-underline"
                >
                  <CornerDownRight className="text-muted-foreground size-3.5 shrink-0" />
                  <span className="line-clamp-1">{ch.title || ch.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Khu vực nút hành động & Xem nhanh Mục lục chương */}
      <div className="mt-4 space-y-3 pt-2">
        <div className="border-border/60 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5">
          <Button
            nativeButton={false}
            variant="default"
            size="default"
            className="gap-1.5 px-3.5"
            render={
              <Link
                to={manual.permalink}
                className="no-underline hover:no-underline"
              >
                <span>
                  {manual.isSeries ? "Mở trang mục tổng" : "Đọc tài liệu"}
                </span>
                <ArrowUpRight className="size-4" />
              </Link>
            }
          />

          {hasChapters && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => setTocOpen((prev) => !prev)}
              aria-expanded={tocOpen}
              className="gap-1.5"
            >
              <ListTree className="size-3.5" />
              <span>Mục lục ({manual.chapters.length})</span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform duration-200",
                  tocOpen && "rotate-180",
                )}
              />
            </Button>
          )}
        </div>

        {/* Khung xem nhanh danh sách chương (Quick TOC) */}
        {hasChapters && tocOpen && (
          <div className="border-border/80 bg-muted/30 rounded-xl border p-3">
            <div className="text-muted-foreground mb-2 flex items-center justify-between text-[11px] font-semibold tracking-wide uppercase">
              <span>Danh mục các chương chính</span>
              <span>Chọn để mở nhanh</span>
            </div>
            <div className="grid max-h-60 grid-cols-1 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
              {manual.chapters.map((ch) => (
                <Link
                  key={ch.id}
                  to={ch.permalink}
                  className="hover:bg-background text-foreground/90 hover:text-foreground group/chap flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs no-underline transition-colors hover:no-underline"
                >
                  <span className="line-clamp-1 font-medium">{ch.label}</span>
                  {ch.subCount > 0 ? (
                    <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 text-[10px]">
                      {ch.subCount} mục
                    </span>
                  ) : (
                    <ArrowUpRight className="text-muted-foreground size-3 shrink-0 opacity-0 transition-opacity group-hover/chap:opacity-100" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
