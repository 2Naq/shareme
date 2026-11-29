import React from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { getDeviceCategoryIcon } from "./categoryIcons";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function BrandCard({ brand, activeCategory, onSelectBrand }) {
  const visibleManualCount =
    activeCategory && activeCategory !== "all"
      ? brand.manuals.filter((m) => m.deviceCategoryId === activeCategory)
          .length
      : brand.manualCount;

  return (
    <button
      type="button"
      onClick={() => onSelectBrand(brand.id)}
      style={{ "--brand-accent": brand.accent || "#2563eb" }}
      className={cn(
        "group border-border/80 bg-card text-card-foreground relative flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-solid p-0 text-left shadow-2xs transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-(--brand-accent)/45 hover:shadow-md",
        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
      )}
    >
      {/* Đường viền nhấn mảnh phía trên theo màu nhận diện hãng */}
      <div
        aria-hidden="true"
        className="h-1 w-full opacity-75 transition-opacity duration-200 group-hover:opacity-100"
        style={{ backgroundColor: brand.accent || "#2563eb" }}
      />

      {/* Khu vực khung đặt Logo (Logo Pedestal) sạch và sáng rõ trên cả Light & Dark Mode */}
      <div className="border-border/60 bg-muted/35 relative flex h-36 w-full items-center justify-center border-b px-6 dark:bg-zinc-900/65">
        <BrandLogo
          brand={brand}
          imgClassName="group-hover:scale-105"
        />

        {/* Xuất xứ thương hiệu */}
        {brand.country && (
          <span className="border-border/80 bg-background/90 text-muted-foreground absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[11px] font-medium">
            {brand.country}
          </span>
        )}

        {/* Tổng số bộ Manual */}
        <Badge
          variant="secondary"
          className="border-border/70 bg-background/90 text-foreground absolute top-3 right-3 gap-1 border font-semibold"
        >
          <BookOpen className="size-3" />
          <span>{visibleManualCount} bộ manual</span>
        </Badge>
      </div>

      {/* Nội dung thông tin thương hiệu */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-foreground m-0 text-lg font-bold tracking-tight">
              {brand.name}
            </h3>
          </div>
          <p className="text-muted-foreground m-0 line-clamp-2 text-xs leading-relaxed sm:text-[13px]">
            {brand.tagline}
          </p>
        </div>

        {/* Các mảng thiết bị hiện có của Hãng */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {brand.deviceCategories.map((dc) => {
              const Icon = getDeviceCategoryIcon(dc.id);
              const isHighlighted =
                activeCategory !== "all" && activeCategory === dc.id;
              return (
                <span
                  key={dc.id}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors",
                    isHighlighted
                      ? "border-primary/40 bg-primary/10 text-foreground font-semibold"
                      : "border-border/80 bg-muted/50 text-foreground/90",
                  )}
                >
                  <Icon className="text-muted-foreground size-3.5" />
                  <span>{dc.label}</span>
                  <span className="text-muted-foreground text-[11px]">
                    ({dc.count})
                  </span>
                </span>
              );
            })}
          </div>

          {/* Dòng thiết bị / giao thức nổi bật */}
          {brand.highlightTags?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {brand.highlightTags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="text-muted-foreground bg-muted/30 rounded px-1.5 py-0.5 font-mono text-[11px]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chân thẻ CTA */}
      <div className="border-border/60 bg-muted/25 flex w-full items-center justify-between border-t px-5 py-3 text-xs font-semibold">
        <span className="text-foreground/90 group-hover:text-foreground transition-colors">
          Xem danh sách Manual ({visibleManualCount})
        </span>
        <span className="text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-1">
          <span>Mở hãng</span>
          <ArrowRight className="size-3.5" />
        </span>
      </div>
    </button>
  );
}
