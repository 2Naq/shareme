import React from "react";
import { Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ManualCard from "./ManualCard";
import BrandLogo from "./BrandLogo";
import DocsEmptyState from "./DocsEmptyState";

export default function SearchResultsView({
  query,
  matchingBrands,
  matchingManuals,
  onSelectBrand,
  onReset,
}) {
  if (matchingBrands.length === 0 && matchingManuals.length === 0) {
    return <DocsEmptyState query={query} onReset={onReset} />;
  }

  return (
    <div className="space-y-6">
      {/* Thanh tóm tắt kết quả tìm kiếm */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        <div className="flex items-center gap-2">
          <Search className="text-muted-foreground size-4" />
          <h2 className="text-foreground m-0 text-base font-bold sm:text-lg">
            Kết quả tìm kiếm cho &ldquo;{query}&rdquo;
          </h2>
          <Badge variant="secondary">{matchingManuals.length} bộ manual</Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReset}
          className="gap-1 text-xs"
        >
          <X className="size-3.5" />
          <span>Đóng tìm kiếm</span>
        </Button>
      </div>

      {/* Lối tắt vào thẳng Hãng nếu từ khóa khớp tên Hãng */}
      {matchingBrands.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Thương hiệu khớp từ khóa
          </div>
          <div className="flex flex-wrap gap-3">
            {matchingBrands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => onSelectBrand(brand.id)}
                className="border-border bg-card hover:border-foreground/30 flex cursor-pointer items-center gap-3 rounded-xl border border-solid px-4 py-2.5 text-left shadow-2xs transition-all hover:shadow-sm"
              >
                <div className="flex h-8 w-24 items-center justify-center">
                  <BrandLogo
                    brand={brand}
                    imgClassName="max-h-7 max-w-[90px]"
                  />
                </div>
                <div className="border-border border-l pl-3">
                  <div className="text-foreground text-sm font-bold">
                    {brand.shortName}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {brand.manualCount} bộ manual
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Danh sách các bộ Manual khớp nội dung */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {matchingManuals.map((manual) => (
          <ManualCard
            key={manual.id}
            manual={manual}
            showBrandBadge
            onClickBrand={onSelectBrand}
            highlightQuery={query}
          />
        ))}
      </div>
    </div>
  );
}
