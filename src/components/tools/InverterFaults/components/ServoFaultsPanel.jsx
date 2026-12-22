"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Search,
  X,
  LayoutGrid,
  Table as TableIcon,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  AlertCircle,
  Power,
  ShieldCheck,
  Layers,
  Copy,
  Check,
  Eye,
  ArrowRight,
  Cog,
  Crosshair,
} from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import {
  ALL_SERVO_FAULTS,
  SERVO_BRANDS,
  SERVO_FAULT_CATEGORIES,
  SERVO_RESET_TYPES,
} from "../servo-data";
import { InverterPagination } from "./InverterPagination";
import { ServoFaultDetailModal } from "./ServoFaultDetailModal";

function normalizeAlarmToken(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[.\-_\s/]/g, "");
}

function getResetShortBadge(resetType) {
  switch (resetType) {
    case "power_cycle":
      return {
        label: "Tắt/Bật nguồn",
        className:
          "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25",
      };
    case "encoder_init":
      return {
        label: "Init Encoder + Homing",
        className:
          "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25",
      };
    case "auto_recover":
      return {
        label: "Tự phục hồi",
        className:
          "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25",
      };
    default:
      return {
        label: "Xóa qua DI / Reset",
        className:
          "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
      };
  }
}

export function ServoFaultsPanel() {
  const { copyToClipboard } = useCopyToClipboard();
  const [copiedId, setCopiedId] = useState(null);

  const [viewMode, setViewMode] = useState("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedResetType, setSelectedResetType] = useState("all");
  const [selectedFault, setSelectedFault] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const sentinelRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const scrollParent =
      sentinel.closest("main") ||
      sentinel.closest(".overflow-auto") ||
      sentinel.closest(".overflow-y-auto");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (scrollParent) {
          const parentTop = scrollParent.getBoundingClientRect().top;
          const sentinelTop = entry.boundingClientRect.top;
          setIsStuck(sentinelTop <= parentTop + 2);
        } else {
          setIsStuck(!entry.isIntersecting);
        }
      },
      { root: scrollParent || null, threshold: [0, 1] },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const filteredFaults = useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    const compactQuery = normalizeAlarmToken(rawQuery);

    return ALL_SERVO_FAULTS.filter((fault) => {
      if (selectedBrand !== "all" && fault.brand !== selectedBrand) {
        return false;
      }
      if (selectedCategory !== "all" && fault.category !== selectedCategory) {
        return false;
      }
      if (
        selectedResetType !== "all" &&
        fault.resetType !== selectedResetType
      ) {
        return false;
      }

      if (rawQuery) {
        const matchesCode =
          fault.code.toLowerCase().includes(rawQuery) ||
          (compactQuery.length >= 2 &&
            normalizeAlarmToken(fault.code).includes(compactQuery));
        const matchesName = fault.name.toLowerCase().includes(rawQuery);
        const matchesModels = fault.models.some((m) =>
          m.toLowerCase().includes(rawQuery),
        );
        const matchesCauses = fault.causes.some((c) =>
          c.toLowerCase().includes(rawQuery),
        );
        const matchesSolutions = fault.solutions.some((s) =>
          s.toLowerCase().includes(rawQuery),
        );
        const matchesParams = fault.relatedParams?.some(
          (p) =>
            p.toLowerCase().includes(rawQuery) ||
            (compactQuery.length >= 3 &&
              normalizeAlarmToken(p).includes(compactQuery)),
        );
        const matchesTips = fault.expertTips?.toLowerCase().includes(rawQuery);

        return (
          matchesCode ||
          matchesName ||
          matchesModels ||
          matchesCauses ||
          matchesSolutions ||
          matchesParams ||
          matchesTips
        );
      }

      return true;
    });
  }, [searchQuery, selectedBrand, selectedCategory, selectedResetType]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBrand, selectedCategory, selectedResetType]);

  const paginatedFaults = useMemo(() => {
    if (pageSize === "all") return filteredFaults;
    const start = (currentPage - 1) * pageSize;
    return filteredFaults.slice(start, start + pageSize);
  }, [filteredFaults, currentPage, pageSize]);

  const powerCycleCount = useMemo(
    () =>
      filteredFaults.filter(
        (f) => f.resetType === "power_cycle" || f.resetType === "encoder_init",
      ).length,
    [filteredFaults],
  );
  const resettableCount = filteredFaults.length - powerCycleCount;

  const activeFilterCount =
    (selectedBrand !== "all" ? 1 : 0) +
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedResetType !== "all" ? 1 : 0);

  const handleResetFilters = () => {
    setSelectedBrand("all");
    setSelectedCategory("all");
    setSelectedResetType("all");
    setSearchQuery("");
  };

  const handleCopy = (e, code) => {
    e.stopPropagation();
    setCopiedId(code);
    copyToClipboard(code, `Đã sao chép mã lỗi Servo ${code}!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activeBrandObj = SERVO_BRANDS.find((b) => b.id === selectedBrand);

  return (
    <div className="space-y-5">
      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          className="flex items-center gap-3 rounded-2xl border border-border/60
            bg-card p-3.5 shadow-xs"
        >
          <div className="rounded-xl bg-red-500/10 p-2.5 text-red-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-xl font-bold text-foreground">
              {filteredFaults.length}
            </div>
            <div className="text-xs text-muted-foreground">
              Mã lỗi & Cảnh báo Servo
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-3 rounded-2xl border border-border/60
            bg-card p-3.5 shadow-xs"
        >
          <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-500">
            <Power className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-xl font-bold text-foreground">
              {powerCycleCount}
            </div>
            <div className="text-xs text-muted-foreground">
              Cần tắt nguồn / Init Encoder
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-3 rounded-2xl border border-border/60
            bg-card p-3.5 shadow-xs"
        >
          <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
            <RotateCcw className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono text-xl font-bold text-foreground">
              {resettableCount}
            </div>
            <div className="text-xs text-muted-foreground">
              Xóa qua Reset / Tự hồi phục
            </div>
          </div>
        </div>

        <div
          className="flex items-center gap-3 rounded-2xl border border-border/60
            bg-card p-3.5 shadow-xs"
        >
          <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-500">
            <Layers className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div
              className="truncate font-mono text-xl font-bold text-foreground"
            >
              {selectedBrand === "all"
                ? "6 Hãng"
                : activeBrandObj?.badge || selectedBrand}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {selectedBrand === "all"
                ? "Sổ tay hãng đã đối chiếu"
                : activeBrandObj?.series}
            </div>
          </div>
        </div>
      </div>

      {/* Verified Source Control & Related Servo Tools Bar */}
      <div
        className="flex flex-col gap-2.5 rounded-2xl border
          border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-xs sm:flex-row
          sm:items-center sm:justify-between"
      >
        <div
          className="flex items-start gap-2 text-muted-foreground
            sm:items-center"
        >
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0
              dark:text-emerald-400"
          />
          <span>
            <strong className="text-foreground">Dữ liệu kiểm chứng:</strong> Đối
            chiếu trực tiếp từ sổ tay Troubleshooting chính hãng{" "}
            <span className="font-medium text-foreground">
              WECON (VD3E/VD2), Mitsubishi (MR-J4), Yaskawa (Sigma-7), Delta
              (ASDA-B2/A2), Panasonic (MINAS A6) & Omron (G5)
            </span>
            .
          </span>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <Link
            href="/tools/servo-axis-calculator"
            className="inline-flex items-center gap-1 rounded-lg border
              border-border bg-background px-2.5 py-1 text-[11px] font-medium
              text-foreground no-underline transition-colors
              hover:border-primary/40 hover:text-primary"
          >
            <Cog className="h-3 w-3 text-primary" />
            Tính Electronic Gear
          </Link>
          <Link
            href="/tools/vd3e-homing-simulator"
            className="inline-flex items-center gap-1 rounded-lg border
              border-border bg-background px-2.5 py-1 text-[11px] font-medium
              text-foreground no-underline transition-colors
              hover:border-primary/40 hover:text-primary"
          >
            <Crosshair className="h-3 w-3 text-primary" />
            Mô phỏng Homing VD3E
          </Link>
        </div>
      </div>

      {/* Sticky Search & Filter Bar */}
      <div ref={sentinelRef} className="h-0 w-full" />
      <div
        className={`sticky top-0 z-20 space-y-3 border bg-card/95 p-3.5
          backdrop-blur-md transition-all duration-200 ${
            isStuck
              ? "rounded-none border-t-0 border-border/80"
              : "rounded-2xl border-border/60"
          }`}
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4
                -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="text"
              placeholder="Tìm mã lỗi Servo (Er.20, AL.52, A.810, AL009, Err24.0, 24.0...), tham số (6065h, PC01, Pn520), triệu chứng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-9 pl-9 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 p-0.5
                  text-muted-foreground hover:text-foreground"
                title="Xóa tìm kiếm"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filter Popover & View Mode */}
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="relative gap-1.5 rounded-xl text-xs font-medium"
                  />
                }
              >
                <Filter className="h-3.5 w-3.5" />
                Bộ Lọc
                {activeFilterCount > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 bg-primary/20 px-1.5 text-[10px]
                      font-bold text-primary"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 space-y-4 p-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <div
                    className="flex items-center gap-1.5 text-sm font-semibold"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Bộ lọc lỗi AC Servo
                  </div>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs text-primary hover:underline"
                    >
                      Đặt lại
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Hãng AC Servo
                  </label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full rounded-lg border border-input
                      bg-background px-2.5 py-1.5 text-xs text-foreground
                      outline-hidden"
                  >
                    {SERVO_BRANDS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Nhóm sự cố kỹ thuật
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full rounded-lg border border-input
                      bg-background px-2.5 py-1.5 text-xs text-foreground
                      outline-hidden"
                  >
                    {SERVO_FAULT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Điều kiện xóa lỗi (Reset)
                  </label>
                  <select
                    value={selectedResetType}
                    onChange={(e) => setSelectedResetType(e.target.value)}
                    className="w-full rounded-lg border border-input
                      bg-background px-2.5 py-1.5 text-xs text-foreground
                      outline-hidden"
                  >
                    {SERVO_RESET_TYPES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
              </PopoverContent>
            </Popover>

            <div
              className="flex items-center rounded-xl border border-border/60
                bg-muted/60 p-0.5"
            >
              <Button
                variant={viewMode === "table" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("table")}
                className="h-8 w-8 rounded-lg"
                title="Xem dạng Bảng (Table)"
              >
                <TableIcon className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8 rounded-lg"
                title="Xem dạng Lưới Thẻ (Cards Grid)"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Brand Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {SERVO_BRANDS.map((brand) => {
            const isSelected = selectedBrand === brand.id;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => setSelectedBrand(brand.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-xs
                font-medium transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : `bg-muted/70 text-muted-foreground hover:bg-muted
                      hover:text-foreground`
                }`}
              >
                {brand.badge}
              </button>
            );
          })}

          <div className="ml-auto flex items-center gap-2">
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-5 gap-1 px-2 text-xs text-muted-foreground
                  hover:text-foreground"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại
              </Button>
            )}
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {filteredFaults.length} kết quả
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Results: Empty / Table / Grid */}
      {paginatedFaults.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-2xl
            border border-dashed border-border bg-card/50 p-12 text-center"
        >
          <p className="text-sm font-medium text-muted-foreground">
            Không tìm thấy mã lỗi Servo nào khớp với điều kiện lọc.
          </p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Hãy thử nhập mã ngắn gọn (ví dụ: AL52, Er20, A810, AL009, Err38)
            hoặc bấm "Đặt lại".
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div
          className="w-full overflow-x-auto rounded-2xl border border-border/60
            bg-card shadow-xs"
        >
          <table className="w-full text-left text-sm">
            <thead
              className="border-b border-border/60 bg-muted/60 text-xs
                font-semibold text-muted-foreground uppercase"
            >
              <tr>
                <th scope="col" className="w-32 px-4 py-3.5">
                  Mã Lỗi LED
                </th>
                <th scope="col" className="w-28 px-4 py-3.5">
                  Hãng Servo
                </th>
                <th scope="col" className="min-w-55 px-4 py-3.5">
                  Tên Sự Cố & Dòng Máy
                </th>
                <th scope="col" className="w-40 px-4 py-3.5">
                  Cách Xóa Lỗi
                </th>
                <th scope="col" className="min-w-64 px-4 py-3.5">
                  Nguyên nhân cốt lõi & Hướng xử lý
                </th>
                <th scope="col" className="w-24 px-4 py-3.5 text-right">
                  Chi tiết
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {paginatedFaults.map((fault) => {
                const brandConfig = SERVO_BRANDS.find(
                  (b) => b.id === fault.brand,
                );
                const resetBadge = getResetShortBadge(fault.resetType);

                return (
                  <tr
                    key={fault.id}
                    onClick={() => setSelectedFault(fault)}
                    className="group cursor-pointer transition-colors
                      hover:bg-muted/40"
                  >
                    <td
                      className="px-4 py-3 font-mono font-bold text-foreground"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-base transition-colors
                            group-hover:text-primary"
                        >
                          {fault.code}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, fault.code)}
                          className="text-muted-foreground opacity-0
                            transition-opacity group-hover:opacity-100
                            hover:text-foreground"
                          title="Sao chép mã lỗi"
                        >
                          {copiedId === fault.code ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-semibold
                          ${brandConfig?.color || ""}`}
                      >
                        {brandConfig?.badge || fault.brand}
                      </Badge>
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">
                        {fault.name}
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground/80">
                        {fault.models.join(", ")}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <Badge
                        variant="outline"
                        className={`text-[11px] ${resetBadge.className}`}
                      >
                        {resetBadge.label}
                      </Badge>
                    </td>

                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <p className="line-clamp-2">{fault.causes[0]}</p>
                    </td>

                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 rounded-lg px-2 text-xs
                          font-medium"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFault(fault);
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Xem
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedFaults.map((fault) => {
            const brandConfig = SERVO_BRANDS.find((b) => b.id === fault.brand);
            const resetBadge = getResetShortBadge(fault.resetType);

            return (
              <div
                key={fault.id}
                onClick={() => setSelectedFault(fault)}
                className="group flex cursor-pointer flex-col justify-between
                  rounded-2xl border border-border/60 bg-card p-4 shadow-xs
                  transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="rounded-lg bg-red-500/10 p-1.5 text-red-500"
                      >
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <span
                        className="font-mono text-lg font-bold text-foreground
                          transition-colors group-hover:text-primary"
                      >
                        {fault.code}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-semibold
                        ${brandConfig?.color || ""}`}
                    >
                      {brandConfig?.badge || fault.brand}
                    </Badge>
                  </div>

                  <div>
                    <h3
                      className="line-clamp-2 text-sm leading-snug font-semibold
                        text-foreground"
                    >
                      {fault.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${resetBadge.className}`}
                      >
                        {resetBadge.label}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {fault.categoryLabel}
                      </Badge>
                    </div>
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {fault.causes[0]}
                  </p>
                </div>

                <div
                  className="mt-4 flex items-center justify-between border-t
                    border-border/40 pt-3 text-xs text-muted-foreground"
                >
                  <span className="max-w-45 truncate">
                    {fault.models.join(", ")}
                  </span>
                  <span
                    className="flex items-center gap-1 font-medium text-primary
                      transition-transform group-hover:translate-x-0.5"
                  >
                    Chẩn đoán <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <InverterPagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        totalItems={filteredFaults.length}
      />

      {/* Detail Modal */}
      <ServoFaultDetailModal
        fault={selectedFault}
        isOpen={Boolean(selectedFault)}
        onClose={() => setSelectedFault(null)}
      />
    </div>
  );
}
