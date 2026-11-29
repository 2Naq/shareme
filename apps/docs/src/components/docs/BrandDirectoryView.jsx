import React from "react";
import { Building2, BookOpenText } from "lucide-react";
import BrandCard from "./BrandCard";
import ManualCard from "./ManualCard";
import DocsEmptyState from "./DocsEmptyState";
import { Badge } from "@/components/ui/badge";
import { getDeviceCategoryIcon } from "./categoryIcons";
import { cn } from "@/lib/utils";

export default function BrandDirectoryView({
  brands,
  deviceCategories,
  activeCategory,
  viewMode,
  setViewMode,
  onSelectBrand,
  onReset,
}) {
  if (brands.length === 0) {
    return <DocsEmptyState onReset={onReset} />;
  }

  // Gom nhóm tất cả Manual mục tổng theo loại thiết bị khi người dùng bật chế độ "Tất cả Manual"
  const manualsByCategory = deviceCategories
    .filter((cat) => activeCategory === "all" || cat.id === activeCategory)
    .map((cat) => {
      const items = brands.flatMap((b) =>
        b.manuals.filter((m) => m.deviceCategoryId === cat.id),
      );
      return {
        ...cat,
        items,
      };
    })
    .filter((group) => group.items.length > 0);

  return (
    <div className="space-y-6">
      {/* Thanh tiêu đề khu vực & Nút chuyển chế độ xem */}
      <div className="border-border/80 flex flex-col justify-between gap-3 border-b pb-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-foreground m-0 text-lg font-bold tracking-tight sm:text-xl">
            {viewMode === "brands"
              ? "Danh mục Thương hiệu (Brands)"
              : "Tất cả Bộ Tài Liệu Mục Tổng"}
          </h2>
          <p className="text-muted-foreground m-0 text-xs sm:text-sm">
            {viewMode === "brands"
              ? "Bấm vào thương hiệu bất kỳ để mở danh sách các bộ Docs & Manual chính hãng"
              : "Hiển thị toàn bộ các trang mục tổng, tự động ẩn các chương con chi tiết"}
          </p>
        </div>

        {/* Chuyển đổi linh hoạt: Xem theo Hãng (Mặc định) vs Xem tất cả Manual */}
        <div className="border-border inline-flex items-center gap-1.5 self-start rounded-xl border border-solid bg-zinc-100/90 p-1 sm:self-auto dark:bg-zinc-900/90">
          <button
            type="button"
            onClick={() => setViewMode("brands")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-3.5 py-1.5 text-xs font-semibold transition-all",
              viewMode === "brands"
                ? "border-border/80 text-foreground bg-white shadow-xs dark:border-zinc-700 dark:bg-zinc-800"
                : "text-muted-foreground hover:text-foreground border-transparent bg-transparent hover:bg-black/5 dark:hover:bg-white/5",
            )}
          >
            <Building2 className="size-3.5" />
            <span>Theo Hãng ({brands.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("manuals")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-solid px-3.5 py-1.5 text-xs font-semibold transition-all",
              viewMode === "manuals"
                ? "border-border/80 text-foreground bg-white shadow-xs dark:border-zinc-700 dark:bg-zinc-800"
                : "text-muted-foreground hover:text-foreground border-transparent bg-transparent hover:bg-black/5 dark:hover:bg-white/5",
            )}
          >
            <BookOpenText className="size-3.5" />
            <span>Tất cả Manual</span>
          </button>
        </div>
      </div>

      {viewMode === "brands" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {brands.map((brand) => (
            <BrandCard
              key={brand.id}
              brand={brand}
              activeCategory={activeCategory}
              onSelectBrand={onSelectBrand}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {manualsByCategory.map((group) => {
            const Icon = getDeviceCategoryIcon(group.id);
            return (
              <section key={group.id} className="space-y-4">
                <div className="border-border/70 flex items-center justify-between border-b pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="border-border bg-muted/60 flex size-9 items-center justify-center rounded-xl border">
                      <Icon className="text-foreground size-4" />
                    </div>
                    <div>
                      <h3 className="text-foreground m-0 text-base font-bold sm:text-lg">
                        {group.fullLabel}
                      </h3>
                      <p className="text-muted-foreground m-0 text-xs">
                        {group.description}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">
                    {group.items.length} bộ tài liệu
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {group.items.map((manual) => (
                    <ManualCard
                      key={manual.id}
                      manual={manual}
                      showBrandBadge
                      onClickBrand={onSelectBrand}
                    />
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
