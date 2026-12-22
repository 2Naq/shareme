"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useStaticSearch } from "fumadocs-core/search/client";
import { BookOpen, Calculator, Newspaper, Search } from "lucide-react";
import { withBasePath } from "@/lib/base-path";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

export default function SearchPage() {
  const [tag, setTag] = useState<string | undefined>(undefined);
  const { search, onSearchChange, isLoading, data } = useStaticSearch({
    from: withBasePath("/api/search"),
    tag,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) onSearchChange(q);
  }, [onSearchChange]);

  const items = Array.isArray(data?.items)
    ? data.items.filter((it: any) => it.type !== "table")
    : [];

  const filterTabs = [
    { label: "Tất cả", value: undefined },
    { label: "PLC", value: "plc" },
    { label: "Biến tần", value: "inverter" },
    { label: "Servo & Khác", value: "other" },
    { label: "Blog", value: "blog" },
    { label: "Công cụ", value: "tools" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Tìm Kiếm Toàn Hệ Thống ShareMe
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tra cứu tức thì xuyên suốt PLC, Biến tần, Servo EtherCAT, Blog thực
          chiến và {TOOLS_REGISTRY.length} Công cụ kỹ thuật (hỗ trợ cả Offline).
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 size-4
              text-muted-foreground"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Nhập lệnh PLC (MC_Power, DRVI), mã lỗi (E.OC1, Er.1b0), thanh ghi (0x6040)..."
            autoFocus
            className="w-full rounded-xl border border-border bg-background py-3
              pr-4 pl-10 text-sm text-foreground outline-none
              focus:border-primary"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {filterTabs.map((tab) => {
            const active = tag === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setTag(tab.value)}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs
                font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : `bg-muted/60 text-muted-foreground hover:bg-muted
                      hover:text-foreground`
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        {search.trim().length === 0 ? (
          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
            <Link
              href="/docs"
              className="flex items-center gap-3 rounded-xl border border-border
                bg-card p-4 text-sm font-semibold text-foreground
                hover:border-primary/40"
            >
              <BookOpen className="size-5 text-primary" />
              Trung tâm Tài liệu Hãng
            </Link>
            <Link
              href="/tools"
              className="flex items-center gap-3 rounded-xl border border-border
                bg-card p-4 text-sm font-semibold text-foreground
                hover:border-primary/40"
            >
              <Calculator className="size-5 text-primary" />
              {TOOLS_REGISTRY.length} Công cụ Kỹ thuật
            </Link>
            <Link
              href="/blog"
              className="flex items-center gap-3 rounded-xl border border-border
                bg-card p-4 text-sm font-semibold text-foreground
                hover:border-primary/40"
            >
              <Newspaper className="size-5 text-primary" />
              Bài viết Blog mới nhất
            </Link>
          </div>
        ) : isLoading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Đang tìm kiếm...
          </div>
        ) : items.length === 0 ? (
          <div
            className="rounded-xl border border-border bg-card py-12 text-center
              text-sm text-muted-foreground"
          >
            Không tìm thấy kết quả phù hợp cho &ldquo;{search}&rdquo;.
          </div>
        ) : (
          items.map((item: any) => (
            <Link
              key={item.id}
              href={item.url}
              className="block rounded-xl border border-border bg-card p-4
                no-underline transition-colors hover:border-primary/50
                hover:bg-accent/40"
            >
              <div className="text-sm font-semibold text-foreground">
                {item.content}
              </div>
              <div className="mt-1 font-mono text-xs text-muted-foreground">
                {item.url}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
