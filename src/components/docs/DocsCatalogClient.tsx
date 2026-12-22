"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronUp,
  FileText,
  Layers,
  Search,
  X,
} from "lucide-react";
import type {
  CatalogBrand,
  CatalogManual,
  DocsCatalogData,
} from "@/lib/docs-catalog";
import { withBasePath } from "@/lib/base-path";

function BrandLogoBadge({ brand }: { brand: CatalogBrand }) {
  if (brand.logo) {
    return (
      <div className="flex h-12 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath(brand.logo)}
          alt={brand.shortName}
          className={`${brand.logoFit} object-contain dark:hidden`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath(brand.logoDark || brand.logo)}
          alt={brand.shortName}
          className={`${brand.logoFit} hidden object-contain dark:block`}
        />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: `${brand.accent}18`, color: brand.accent }}
      className="flex size-11 items-center justify-center rounded-xl font-mono
        text-base font-extrabold"
    >
      {brand.shortName.slice(0, 3).toUpperCase()}
    </div>
  );
}

function ManualCardItem({ manual }: { manual: CatalogManual }) {
  const [expanded, setExpanded] = useState(false);
  const previewChapters = expanded
    ? manual.chapters
    : manual.chapters.slice(0, 6);

  return (
    <div
      className="flex flex-col justify-between rounded-2xl border border-border
        bg-card p-5 shadow-2xs transition-all hover:border-primary/45
        hover:shadow-md"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs
                font-semibold text-primary"
            >
              {manual.brandName}
            </span>
            <span
              className="rounded-md border border-border bg-muted/50 px-2 py-0.5
                text-xs font-medium text-muted-foreground"
            >
              {manual.deviceCategoryLabel}
            </span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {manual.isSeries
              ? `${manual.totalPages} chương`
              : "Tài liệu chuyên đề"}
          </span>
        </div>

        <Link
          href={manual.permalink}
          className="block text-base font-bold text-foreground no-underline
            transition-colors hover:text-primary sm:text-lg"
        >
          {manual.title}
        </Link>

        <p
          className="m-0 line-clamp-2 text-xs leading-relaxed
            text-muted-foreground sm:text-sm"
        >
          {manual.description}
        </p>

        {manual.isSeries && manual.chapters.length > 0 && (
          <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
            <div
              className="mb-2 flex items-center justify-between text-xs
                font-semibold text-muted-foreground"
            >
              <span>Mục lục nhanh ({manual.chapters.length} mục)</span>
              {manual.chapters.length > 6 && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1
                    text-primary hover:underline"
                >
                  {expanded ? (
                    <>
                      Thu gọn <ChevronUp className="size-3.5" />
                    </>
                  ) : (
                    <>
                      Xem đủ {manual.chapters.length} chương{" "}
                      <ChevronDown className="size-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {previewChapters.map((ch) => (
                <Link
                  key={ch.id}
                  href={ch.permalink}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1
                    text-xs text-foreground/85 no-underline transition-colors
                    hover:bg-background hover:text-primary"
                >
                  <FileText className="size-3 shrink-0 text-muted-foreground" />
                  <span className="truncate">{ch.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        className="mt-4 flex items-center justify-between border-t
          border-border/60 pt-3.5"
      >
        <div className="flex flex-wrap gap-1">
          {manual.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px]
                text-muted-foreground"
            >
              #{t}
            </span>
          ))}
        </div>

        <Link
          href={manual.permalink}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3
            py-1.5 text-xs font-semibold text-primary-foreground no-underline
            transition-colors hover:bg-primary/90"
        >
          Mở sổ tay <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function DocsCatalogClient({ catalog }: { catalog: DocsCatalogData }) {
  const [viewMode, setViewMode] = useState<"brands" | "manuals">("brands");
  const [selectedBrandId, setSelectedBrandId] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState<string>("");

  // Hydrate initial filters from URL query (`?brand=wecon&category=plc&view=manuals`)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const b = params.get("brand");
    const c = params.get("category");
    const v = params.get("view");
    if (b) setSelectedBrandId(b.toLowerCase());
    if (c) setSelectedCategory(c.toLowerCase());
    if (v === "manuals") setViewMode("manuals");
  }, []);

  // Sync URL query cleanly without page reload
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedBrandId) params.set("brand", selectedBrandId);
    if (selectedCategory && selectedCategory !== "all")
      params.set("category", selectedCategory);
    if (viewMode === "manuals") params.set("view", "manuals");
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }, [selectedBrandId, selectedCategory, viewMode]);

  const activeBrand = useMemo(
    () => catalog.brands.find((b) => b.id === selectedBrandId),
    [catalog.brands, selectedBrandId],
  );

  const allManuals = useMemo(
    () => catalog.brands.flatMap((b) => b.manuals),
    [catalog.brands],
  );

  const filteredBrands = useMemo(() => {
    if (selectedCategory === "all") return catalog.brands;
    return catalog.brands.filter((b) =>
      b.deviceCategories.some((dc) => dc.id === selectedCategory),
    );
  }, [catalog.brands, selectedCategory]);

  const filteredManuals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allManuals.filter((m) => {
      if (selectedBrandId && m.brandId !== selectedBrandId) return false;
      if (selectedCategory !== "all" && m.deviceCategoryId !== selectedCategory)
        return false;
      if (q && !m.searchText.includes(q)) return false;
      return true;
    });
  }, [allManuals, selectedBrandId, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div
        className="bg-grid relative overflow-hidden rounded-3xl border
          border-border bg-card p-6 shadow-xs sm:p-8"
      >
        <div
          className="flex flex-col justify-between gap-6 lg:flex-row
            lg:items-end"
        >
          <div className="max-w-2xl space-y-2.5">
            <div
              className="inline-flex items-center gap-2 rounded-full border
                border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold
                text-primary"
            >
              <Layers className="size-3.5" />
              Tài Liệu Kỹ Thuật
            </div>
            <h1
              className="text-2xl font-extrabold tracking-tight text-foreground
                sm:text-4xl"
            >
              Notes & Manual
            </h1>
            <p
              className="text-sm leading-relaxed text-muted-foreground
                sm:text-base"
            >
              Toàn bộ {catalog.stats.totalDocs} chương tài liệu thành{" "}
              <strong>{catalog.stats.totalManuals} bộ Tech Notes </strong> của{" "}
              <strong>{catalog.stats.totalBrands} thương hiệu</strong>.
            </p>
          </div>

          {/* Toggle Theo Hãng vs Tất cả Manual */}
          <div
            className="inline-flex items-center gap-2 self-start rounded-xl
              border border-border bg-muted/60 p-1.5"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBrandId("");
                setViewMode("brands");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5
                rounded-lg px-3.5 py-2 text-xs font-semibold transition-all
                sm:text-sm ${
                  viewMode === "brands" && !activeBrand
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <Building2 className="size-4" />
              Theo Hãng ({catalog.stats.totalBrands})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedBrandId("");
                setViewMode("manuals");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5
                rounded-lg px-3.5 py-2 text-xs font-semibold transition-all
                sm:text-sm ${
                  viewMode === "manuals" || activeBrand
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
            >
              <BookOpen className="size-4" />
              Tất cả Manual ({catalog.stats.totalManuals})
            </button>
          </div>
        </div>

        {/* Search & Device Category Filter Bar */}
        <div
          className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center
            sm:justify-between"
        >
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4
                -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm dòng PLC, Servo VD3E, mã lệnh, thanh ghi..."
              className="w-full rounded-xl border border-border bg-background
                py-2.5 pr-9 pl-10 text-sm text-foreground
                placeholder:text-muted-foreground focus:border-primary
                focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2
                  cursor-pointer rounded-md p-1 text-muted-foreground
                  hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs
                font-semibold transition-colors ${
                  selectedCategory === "all"
                    ? "bg-primary text-primary-foreground"
                    : `border border-border bg-background text-muted-foreground
                      hover:text-foreground`
                }`}
            >
              Tất cả thiết bị
            </button>
            {catalog.deviceCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs
                font-semibold transition-colors ${
                  selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground"
                    : `border border-border bg-background text-muted-foreground
                      hover:text-foreground`
                }`}
              >
                {cat.label} ({cat.manualCount})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Brand Breadcrumb Bar */}
      {activeBrand && (
        <div
          className="flex flex-wrap items-center justify-between gap-4
            rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center gap-4">
            <BrandLogoBadge brand={activeBrand} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground sm:text-xl">
                  {activeBrand.name}
                </h2>
                <span
                  className="rounded-md bg-muted px-2 py-0.5 text-xs
                    text-muted-foreground"
                >
                  {activeBrand.country}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                {activeBrand.tagline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedBrandId("");
              setViewMode("brands");
            }}
            className="inline-flex cursor-pointer items-center gap-1.5
              rounded-xl border border-border bg-muted/50 px-3.5 py-2 text-xs
              font-semibold text-foreground hover:bg-muted"
          >
            <ArrowLeft className="size-3.5" />
            Quay lại Danh mục Hãng
          </button>
        </div>
      )}

      {/* View 1: Brand Directory Grid */}
      {!query.trim() && !activeBrand && viewMode === "brands" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredBrands.map((brand) => (
            <div
              key={brand.id}
              onClick={() => setSelectedBrandId(brand.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  setSelectedBrandId(brand.id);
              }}
              className="group flex cursor-pointer flex-col justify-between
                rounded-2xl border border-border bg-card p-6 shadow-2xs
                transition-all hover:border-primary/50 hover:shadow-md"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <BrandLogoBadge brand={brand} />
                  <span
                    className="rounded-full border border-border bg-muted/50
                      px-3 py-1 font-mono text-xs font-semibold text-foreground"
                  >
                    {brand.manualCount} bộ Manual · {brand.totalDocCount} bài
                  </span>
                </div>

                <div>
                  <h2
                    className="text-lg font-bold text-foreground
                      group-hover:text-primary sm:text-xl"
                  >
                    {brand.name}
                  </h2>
                  <p
                    className="mt-1 text-xs leading-relaxed
                      text-muted-foreground sm:text-sm"
                  >
                    {brand.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {brand.deviceCategories.map((dc) => (
                    <span
                      key={dc.id}
                      className="rounded-md bg-primary/10 px-2.5 py-1 text-xs
                        font-semibold text-primary"
                    >
                      {dc.label}: {dc.count} bộ
                    </span>
                  ))}
                </div>

                {/* Quick Manual Links inside Brand Card */}
                <div
                  className="space-y-1.5 rounded-xl border border-border/70
                    bg-muted/30 p-3"
                >
                  {brand.manuals.slice(0, 3).map((m) => (
                    <Link
                      key={m.id}
                      href={m.permalink}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center justify-between gap-2
                        rounded-lg px-2 py-1.5 text-xs font-medium
                        text-foreground no-underline transition-colors
                        hover:bg-background hover:text-primary"
                    >
                      <span className="truncate">📘 {m.title}</span>
                      <span
                        className="shrink-0 font-mono text-[11px]
                          text-muted-foreground"
                      >
                        {m.isSeries ? `${m.totalPages} tr.` : "Độc lập"}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div
                className="mt-5 flex items-center justify-between border-t
                  border-border/60 pt-3.5 text-xs font-semibold text-primary"
              >
                <span>
                  Xem toàn bộ {brand.manualCount} bộ tài liệu của{" "}
                  {brand.shortName}
                </span>
                <ArrowRight
                  className="size-4 transition-transform
                    group-hover:translate-x-1"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* View 2: Manual Cards List (Filtered by Brand / Category / Search Query) */
        <div className="space-y-4">
          {filteredManuals.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed border-border bg-card
                p-12 text-center"
            >
              <p className="text-sm font-medium text-muted-foreground">
                Không tìm thấy bộ tài liệu nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("all");
                  setSelectedBrandId("");
                }}
                className="mt-3 cursor-pointer rounded-lg bg-primary px-4 py-2
                  text-xs font-semibold text-primary-foreground"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredManuals.map((manual) => (
                <ManualCardItem key={manual.id} manual={manual} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
