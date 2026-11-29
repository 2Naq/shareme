import React, { useMemo } from "react";
import { ArrowLeft, ChevronRight, BookOpenText, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BrandLogo from "./BrandLogo";
import ManualCard from "./ManualCard";
import DocsEmptyState from "./DocsEmptyState";
import { getDeviceCategoryIcon } from "./categoryIcons";
import { cn } from "@/lib/utils";

/**
 * Giao diện chi tiết của một Hãng (Brand Hub Detail):
 * Hiển thị danh sách các Bộ Docs / Manual mục tổng của hãng đó,
 * phân nhóm rõ ràng theo từng loại thiết bị (PLC, Inverter, Servo, Temperature...).
 */
export default function BrandDetailView({
  brand,
  allBrands,
  activeCategory,
  setActiveCategory,
  onBackToAllBrands,
  onSelectBrand,
}) {
  // Nhóm các bộ Manual của hãng theo từng mảng thiết bị
  const groupedManuals = useMemo(() => {
    const filtered =
      activeCategory === "all"
        ? brand.manuals
        : brand.manuals.filter((m) => m.deviceCategoryId === activeCategory);

    const groupsMap = new Map();
    for (const manual of filtered) {
      if (!groupsMap.has(manual.deviceCategoryId)) {
        groupsMap.set(manual.deviceCategoryId, {
          id: manual.deviceCategoryId,
          label: manual.deviceCategoryLabel,
          fullLabel:
            manual.deviceCategoryFullLabel || manual.deviceCategoryLabel,
          items: [],
        });
      }
      groupsMap.get(manual.deviceCategoryId).items.push(manual);
    }

    return Array.from(groupsMap.values());
  }, [brand.manuals, activeCategory]);

  return (
    <div className="space-y-6">
      {/* Thanh điều hướng Breadcrumb & Chuyển nhanh giữa các hãng */}
      <div className="border-border/70 bg-card/50 flex flex-col justify-between gap-3 rounded-2xl border p-3 sm:flex-row sm:items-center sm:px-4">
        <div className="flex items-center gap-2 text-sm">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToAllBrands}
            className="gap-1.5"
          >
            <ArrowLeft className="size-3.5" />
            <span>Tất cả hãng</span>
          </Button>
          <ChevronRight className="text-muted-foreground size-4 shrink-0" />
          <span className="text-muted-foreground hidden text-xs sm:inline">
            Danh mục hãng
          </span>
          <ChevronRight className="text-muted-foreground hidden size-3.5 shrink-0 sm:inline" />
          <span className="text-foreground font-bold">{brand.shortName}</span>
        </div>

        {/* Chuyển nhanh sang hãng khác trong 1 click */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {allBrands.map((b) => {
            const isCurrent = b.id === brand.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onSelectBrand(b.id)}
                className={cn(
                  "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-2.5 py-1 text-xs font-semibold transition-all",
                  isCurrent
                    ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                    : "border-border/70 bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: b.accent || "#2563eb" }}
                />
                <span>{b.shortName}</span>
                <span
                  className={cn(
                    "text-[10px]",
                    isCurrent
                      ? "text-primary-foreground/80"
                      : "text-muted-foreground",
                  )}
                >
                  ({b.manualCount})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Banner thông tin Hãng */}
      <div
        style={{ "--brand-accent": brand.accent || "#2563eb" }}
        className="border-border/80 bg-card relative overflow-hidden rounded-2xl border p-5 shadow-2xs sm:p-6"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1"
          style={{ backgroundColor: brand.accent || "#2563eb" }}
        />

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="border-border/70 bg-muted/35 flex h-20 w-44 shrink-0 items-center justify-center rounded-xl border px-4 dark:bg-zinc-900/70">
              <BrandLogo brand={brand} />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-foreground m-0 text-xl font-extrabold tracking-tight sm:text-2xl">
                  {brand.name}
                </h2>
                {brand.country && (
                  <Badge variant="outline" className="text-xs font-medium">
                    {brand.country}
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground m-0 max-w-2xl text-xs leading-relaxed sm:text-sm">
                {brand.tagline}
              </p>
              <div className="text-muted-foreground flex flex-wrap items-center gap-4 pt-1 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpenText className="text-foreground size-3.5" />
                  <strong className="text-foreground">
                    {brand.manualCount}
                  </strong>{" "}
                  bộ manual mục tổng
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileCode2 className="text-foreground size-3.5" />
                  <strong className="text-foreground">
                    {brand.totalDocCount}
                  </strong>{" "}
                  bài viết &amp; chương chi tiết
                </span>
              </div>
            </div>
          </div>

          {/* Bộ lọc nhanh nhóm thiết bị ngay trong phạm vi Hãng */}
          {brand.deviceCategories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={cn(
                  "cursor-pointer rounded-lg border border-solid px-3 py-1.5 text-xs font-semibold transition-all",
                  activeCategory === "all"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                Tất cả ({brand.manualCount})
              </button>
              {brand.deviceCategories.map((dc) => {
                const Icon = getDeviceCategoryIcon(dc.id);
                const isSelected = activeCategory === dc.id;
                return (
                  <button
                    key={dc.id}
                    type="button"
                    onClick={() => setActiveCategory(dc.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-3 py-1.5 text-xs font-semibold transition-all",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span>{dc.label}</span>
                    <span>({dc.count})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Danh sách các Bộ Docs / Manual mục tổng của Hãng theo từng nhóm thiết bị */}
      {groupedManuals.length === 0 ? (
        <DocsEmptyState onReset={() => setActiveCategory("all")} />
      ) : (
        <div className="space-y-8">
          {groupedManuals.map((group) => {
            const GroupIcon = getDeviceCategoryIcon(group.id);
            return (
              <section key={group.id} className="space-y-4">
                <div className="border-border/80 flex items-center justify-between border-b pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="border-border bg-muted/60 flex size-9 items-center justify-center rounded-xl border">
                      <GroupIcon className="text-foreground size-4" />
                    </div>
                    <div>
                      <h3 className="text-foreground m-0 text-base font-bold sm:text-lg">
                        {group.fullLabel}
                      </h3>
                      <p className="text-muted-foreground m-0 text-xs">
                        Danh mục tài liệu {group.label} chính hãng{" "}
                        {brand.shortName}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    {group.items.length} bộ tài liệu
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {group.items.map((manual) => (
                    <ManualCard key={manual.id} manual={manual} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
