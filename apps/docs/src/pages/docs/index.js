import React, { useState, useMemo, useCallback } from "react";
import Layout from "@theme/Layout";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { useLocation, useHistory } from "@docusaurus/router";
import { useDocsCatalog } from "@site/src/components/docs/useDynamicDocsCategories";
import DocsHeader from "@site/src/components/docs/DocsHeader";
import BrandDirectoryView from "@site/src/components/docs/BrandDirectoryView";
import BrandDetailView from "@site/src/components/docs/BrandDetailView";
import SearchResultsView from "@site/src/components/docs/SearchResultsView";

export default function DocsShowcase() {
  const { siteConfig } = useDocusaurusContext();
  const location = useLocation();
  const history = useHistory();
  const { stats, deviceCategories, brands } = useDocsCatalog();

  const [searchQuery, setSearchQuery] = useState("");

  // Đồng bộ trạng thái Hãng đang mở, Nhóm thiết bị & Chế độ xem qua URL query (?brand=wecon&category=plc)
  const queryParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search],
  );
  const selectedBrandId = queryParams.get("brand") || null;
  const activeCategory = queryParams.get("category") || "all";
  const viewMode =
    queryParams.get("view") === "manuals" ? "manuals" : "brands";

  const updateUrlParams = useCallback(
    (updater, replace = false) => {
      const nextParams = new URLSearchParams(location.search);
      updater(nextParams);
      const searchStr = nextParams.toString();
      const nextUrl = searchStr
        ? `${location.pathname}?${searchStr}`
        : location.pathname;

      if (replace) {
        history.replace(nextUrl);
      } else {
        history.push(nextUrl);
      }
    },
    [location.pathname, location.search, history],
  );

  const setActiveCategory = useCallback(
    (catId) => {
      updateUrlParams((params) => {
        if (!catId || catId === "all") {
          params.delete("category");
        } else {
          params.set("category", catId);
        }
      });
    },
    [updateUrlParams],
  );

  const setViewMode = useCallback(
    (mode) => {
      updateUrlParams((params) => {
        if (mode === "manuals") {
          params.set("view", "manuals");
        } else {
          params.delete("view");
        }
      }, true);
    },
    [updateUrlParams],
  );

  const handleSelectBrand = useCallback(
    (brandId) => {
      setSearchQuery("");
      updateUrlParams((params) => {
        params.set("brand", brandId);
        params.delete("view");

        // Nếu đang lọc 1 nhóm thiết bị mà hãng mới không có nhóm đó thì tự động mở rộng về "all"
        const currentCat = params.get("category");
        if (currentCat && currentCat !== "all") {
          const targetBrand = brands.find((b) => b.id === brandId);
          const hasCat = targetBrand?.deviceCategories?.some(
            (dc) => dc.id === currentCat,
          );
          if (!hasCat) {
            params.delete("category");
          }
        }
      });

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [brands, updateUrlParams],
  );

  const handleBackToAllBrands = useCallback(() => {
    updateUrlParams((params) => {
      params.delete("brand");
    });
  }, [updateUrlParams]);

  const handleResetAll = useCallback(() => {
    setSearchQuery("");
    history.push(location.pathname);
  }, [history, location.pathname]);

  // Hãng hiện đang được chọn (nếu có ?brand=...)
  const selectedBrand = useMemo(() => {
    if (!selectedBrandId) return null;
    return (
      brands.find(
        (b) => b.id.toLowerCase() === selectedBrandId.toLowerCase(),
      ) || null
    );
  }, [brands, selectedBrandId]);

  // Danh sách Hãng sau khi lọc theo Nhóm thiết bị (trên màn hình Danh mục Hãng)
  const filteredBrands = useMemo(() => {
    if (activeCategory === "all") return brands;
    return brands.filter((b) =>
      b.deviceCategories.some((dc) => dc.id === activeCategory),
    );
  }, [brands, activeCategory]);

  // Tìm kiếm sâu trên toàn bộ Hãng, Bộ Manual, Tags và các Chương bên trong
  const { matchingBrands, matchingManuals } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return { matchingBrands: [], matchingManuals: [] };
    }

    const brandMatches = brands.filter(
      (b) =>
        b.id.includes(q) ||
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q),
    );

    const sourceBrands = selectedBrand ? [selectedBrand] : brands;
    const manualMatches = sourceBrands
      .flatMap((b) => b.manuals)
      .filter((m) => {
        if (activeCategory !== "all" && m.deviceCategoryId !== activeCategory) {
          return false;
        }
        return m.searchText.includes(q);
      });

    return {
      matchingBrands: selectedBrand ? [] : brandMatches,
      matchingManuals: manualMatches,
    };
  }, [brands, selectedBrand, activeCategory, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <Layout
      title={`Tài liệu kỹ thuật | ${siteConfig.title}`}
      description="Kho tài liệu kỹ thuật và sổ tay hướng dẫn sử dụng PLC, Biến tần, Servo, Đồng hồ nhiệt theo thương hiệu"
    >
      <main className="bg-background text-foreground min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <DocsHeader
            stats={stats}
            deviceCategories={deviceCategories}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />

          {isSearching ? (
            <SearchResultsView
              query={searchQuery.trim()}
              matchingBrands={matchingBrands}
              matchingManuals={matchingManuals}
              onSelectBrand={handleSelectBrand}
              onReset={() => setSearchQuery("")}
            />
          ) : selectedBrand ? (
            <BrandDetailView
              brand={selectedBrand}
              allBrands={brands}
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
              onBackToAllBrands={handleBackToAllBrands}
              onSelectBrand={handleSelectBrand}
            />
          ) : (
            <BrandDirectoryView
              brands={filteredBrands}
              deviceCategories={deviceCategories}
              activeCategory={activeCategory}
              viewMode={viewMode}
              setViewMode={setViewMode}
              onSelectBrand={handleSelectBrand}
              onReset={handleResetAll}
            />
          )}
        </div>
      </main>
    </Layout>
  );
}
