import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Archive, ArrowLeft } from "lucide-react";
import { getBlogArchiveByYear } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Lưu Trữ Bài Viết Theo Năm — Blog Kỹ Thuật",
  description:
    "Danh mục toàn bộ bài viết Blog kỹ thuật trên ShareMe sắp xếp theo dòng thời gian.",
};

export default function BlogArchivePage() {
  const groups = getBlogArchiveByYear();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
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
          <Archive className="size-7 text-primary" />
          Lưu Trữ Bài Viết (Archive)
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Toàn bộ bài viết kỹ thuật được xuất bản trên ShareMe theo thứ tự thời
          gian.
        </p>
      </div>

      <div className="mt-8 space-y-10">
        {groups.map((group) => (
          <section key={group.year}>
            <div className="flex items-center gap-3">
              <h2 className="font-mono text-2xl font-extrabold text-foreground">
                {group.year}
              </h2>
              <span
                className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs
                  font-semibold text-muted-foreground"
              >
                {group.posts.length} bài
              </span>
            </div>

            <ul
              className="mt-4 divide-y divide-border rounded-2xl border
                border-border bg-card"
            >
              {group.posts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={post.url}
                    className="group flex flex-col gap-1 px-5 py-3.5
                      no-underline transition-colors hover:bg-muted/40
                      sm:flex-row sm:items-baseline sm:gap-4"
                  >
                    <time
                      className="shrink-0 font-mono text-xs
                        text-muted-foreground"
                    >
                      {post.date}
                    </time>
                    <span
                      className="text-sm font-semibold text-foreground
                        transition-colors group-hover:text-primary"
                    >
                      {post.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
