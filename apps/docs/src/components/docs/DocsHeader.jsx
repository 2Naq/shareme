import React, { useEffect, useRef } from "react";
import {
  SearchIcon,
  XIcon,
  Layers,
  BookOpenText,
  Building2,
  FileCode2,
} from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupButton,
} from "@/components/ui/input-group";
import { getDeviceCategoryIcon } from "./categoryIcons";
import { cn } from "@/lib/utils";

export default function DocsHeader({
  stats,
  deviceCategories,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
}) {
  const inputRef = useRef(null);

  // Phím tắt "/" giúp kỹ sư focus nhanh vào ô tìm kiếm tài liệu
  useEffect(() => {
    function handleKeyDown(e) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="border-border/80 bg-card/40 relative overflow-hidden rounded-3xl border px-4 py-8 sm:px-8 sm:py-10">
      {/* Lưới kỹ thuật mảnh đồng bộ ngôn ngữ thiết kế công nghiệp */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 bg-size-[36px_36px] bg-center opacity-75",
          "bg-[linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)]",
          "dark:bg-[linear-gradient(to_right,#27272a_1px,transparent_1px),linear-gradient(to_bottom,#27272a_1px,transparent_1px)]",
          "mask-[radial-gradient(ellipse_at_top,black_45%,transparent_85%)]",
        )}
      />

      <div className="mx-auto max-w-3xl space-y-5 text-center">
        {/* Eyebrow & Thống kê tổng quan */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="border-border bg-background/90 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-2xs backdrop-blur-xs">
            <Building2 className="text-foreground size-3.5" />
            <strong className="text-foreground">
              {stats.totalBrands}
            </strong>{" "}
            hãng thiết bị
          </span>
          <span className="border-border bg-background/90 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-2xs backdrop-blur-xs">
            <BookOpenText className="text-foreground size-3.5" />
            <strong className="text-foreground">{stats.totalManuals}</strong> bộ
            manual mục tổng
          </span>
          <span className="border-border bg-background/90 text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shadow-2xs backdrop-blur-xs">
            <FileCode2 className="text-foreground size-3.5" />
            <strong className="text-foreground">{stats.totalDocs}</strong>{" "}
            chuyên đề kỹ thuật
          </span>
        </div>

        {/* Tiêu đề chính */}
        <div className="space-y-2">
          <h1 className="text-foreground m-0 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.6rem]">
            Tổng hợp Tài Liệu
          </h1>
          <p className="text-muted-foreground m-0 mx-auto max-w-2xl text-sm leading-relaxed sm:text-base">
            Chọn thương hiệu để tra cứu các bộ sổ tay kỹ thuật mục tổng theo
            từng dòng thiết bị, hoặc tìm kiếm trực tiếp theo mã model và giao
            thức công nghiệp.
          </p>
        </div>

        {/* Thanh tìm kiếm sâu (Deep Search) */}
        <div className="mx-auto max-w-2xl pt-1">
          <InputGroup className="bg-background/95 border-border/90 h-12 w-full rounded-2xl shadow-sm backdrop-blur-xs transition-shadow focus-within:shadow-md">
            <InputGroupAddon align="inline-start" className="pl-4">
              <SearchIcon className="text-muted-foreground size-4" />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              className="w-full text-sm"
              placeholder="Tìm hãng, mã thiết bị hoặc giao thức (FX3U, LX6V, VD3E, E720, EtherCAT)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <InputGroupAddon align="inline-end" className="pr-3">
              {searchQuery ? (
                <InputGroupButton
                  size="icon-xs"
                  onClick={() => setSearchQuery("")}
                  title="Xóa tìm kiếm"
                >
                  <XIcon className="size-3.5" />
                </InputGroupButton>
              ) : (
                <kbd className="border-border bg-muted text-muted-foreground pointer-events-none hidden h-5 items-center rounded border px-1.5 font-mono text-[11px] font-medium select-none sm:inline-flex">
                  /
                </kbd>
              )}
            </InputGroupAddon>
          </InputGroup>
        </div>

        {/* Bộ lọc Nhóm Thiết Bị */}
        {deviceCategories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3.5 py-1.5 text-xs font-semibold transition-all",
                activeCategory === "all"
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-background/85 text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Layers className="size-3.5" />
              <span>Tất cả thiết bị</span>
              <span
                className={cn(
                  "py-0.2 rounded-full px-1.5 text-[11px]",
                  activeCategory === "all"
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {stats.totalManuals}
              </span>
            </button>

            {deviceCategories.map((cat) => {
              const Icon = getDeviceCategoryIcon(cat.id);
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3.5 py-1.5 text-xs font-semibold transition-all",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-background/85 text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{cat.label}</span>
                  <span
                    className={cn(
                      "py-0.2 rounded-full px-1.5 text-[11px]",
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {cat.manualCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
