import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Tag } from "lucide-react";
import { getAllBlogTags } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Danh Mục Chủ Đề (Tags) — Blog Kỹ Thuật",
  description:
    "Tra cứu bài viết Blog kỹ thuật tự động hóa theo từng chủ đề chuyên môn.",
};

export default function BlogTagsIndexPage() {
  const tags = getAllBlogTags();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold
          text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Quay lại Blog
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <h1
          className="flex items-center gap-2.5 text-3xl font-extrabold
            tracking-tight text-foreground"
        >
          <Tag className="size-7 text-primary" />
          Tất Cả Chủ Đề Blog ({tags.length})
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Chọn một chủ đề kỹ thuật bên dưới để lọc toàn bộ bài viết liên quan.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {tags.map((t) => (
          <Link
            key={t.slug}
            href={`/blog/tags/${t.slug}`}
            className="group flex items-center justify-between rounded-xl border
              border-border bg-card p-4 no-underline transition-all
              hover:border-primary/50 hover:shadow-xs"
          >
            <div className="min-w-0 pr-2">
              <div
                className="truncate text-sm font-bold text-foreground
                  group-hover:text-primary"
              >
                #{t.label}
              </div>
              <div
                className="mt-0.5 truncate font-mono text-[11px]
                  text-muted-foreground"
              >
                /{t.slug}
              </div>
            </div>
            <span
              className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5
                font-mono text-xs font-bold text-primary"
            >
              {t.count}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
