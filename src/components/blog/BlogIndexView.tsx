import React from "react";
import Link from "next/link";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Rss,
  Tag,
  Users,
} from "lucide-react";
import type { BlogTagInfo } from "@/lib/blog";
import {
  BlogPostCard,
  type SerializableBlogPost,
} from "@/components/blog/BlogPostCard";

export function BlogIndexView({
  posts,
  topTags,
  currentPage,
  totalPages,
  totalPosts,
}: {
  posts: SerializableBlogPost[];
  topTags: BlogTagInfo[];
  currentPage: number;
  totalPages: number;
  totalPosts: number;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div
        className="flex flex-col justify-between gap-4 border-b border-border
          pb-8 md:flex-row md:items-end"
      >
        <div>
          <div
            className="text-xs font-bold tracking-wider text-primary uppercase"
          >
            Blog · {totalPosts} Bài Viết
          </div>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-tight
              text-foreground sm:text-4xl"
          >
            Góc Kỹ Thuật
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/blog/authors"
            className="inline-flex items-center gap-1.5 rounded-xl border
              border-border bg-card px-3 py-2 text-xs font-semibold
              text-foreground transition-colors hover:border-primary/40
              hover:text-primary"
          >
            <Users className="size-3.5" />
            Tác giả
          </Link>
          <Link
            href="/blog/tags"
            className="inline-flex items-center gap-1.5 rounded-xl border
              border-border bg-card px-3 py-2 text-xs font-semibold
              text-foreground transition-colors hover:border-primary/40
              hover:text-primary"
          >
            <Tag className="size-3.5" />
            Chủ đề
          </Link>
          <Link
            href="/blog/archive"
            className="inline-flex items-center gap-1.5 rounded-xl border
              border-border bg-card px-3 py-2 text-xs font-semibold
              text-foreground transition-colors hover:border-primary/40
              hover:text-primary"
          >
            <Archive className="size-3.5" />
            Lưu trữ
          </Link>
          <a
            href="/shareme/blog/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            title="RSS Feed"
            className="inline-flex items-center gap-1.5 rounded-xl border
              border-border bg-card px-3 py-2 text-xs font-semibold
              text-amber-600 transition-colors hover:border-amber-500/40
              dark:text-amber-400"
          >
            <Rss className="size-3.5" />
            RSS
          </a>
        </div>
      </div>

      {/* Popular Tags Strip */}
      {topTags.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">
            Chủ đề nổi bật:
          </span>
          {topTags.slice(0, 12).map((t) => (
            <Link
              key={t.slug}
              href={`/blog/tags/${t.slug}`}
              className="rounded-lg border border-border bg-card px-2.5 py-1
                text-xs font-medium text-muted-foreground transition-colors
                hover:border-primary/40 hover:text-primary"
            >
              #{t.label}{" "}
              <span className="font-mono text-[10px] opacity-75">
                ({t.count})
              </span>
            </Link>
          ))}
          <Link
            href="/blog/tags"
            className="px-2 py-1 text-xs font-semibold text-primary
              hover:underline"
          >
            Tất cả chủ đề →
          </Link>
        </div>
      )}

      {/* Posts Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, idx) => (
          <BlogPostCard
            key={post.slug}
            post={post}
            featured={currentPage === 1 && idx === 0}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Phân trang Blog"
          className="mt-12 flex items-center justify-center gap-2 border-t
            border-border pt-8"
        >
          {currentPage > 1 && (
            <Link
              href={
                currentPage === 2 ? "/blog" : `/blog/page/${currentPage - 1}`
              }
              className="inline-flex items-center gap-1 rounded-xl border
                border-border bg-card px-3.5 py-2 text-xs font-semibold
                text-foreground hover:border-primary/40"
            >
              <ChevronLeft className="size-4" />
              Trang trước
            </Link>
          )}

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const href = p === 1 ? "/blog" : `/blog/page/${p}`;
            const active = p === currentPage;
            return (
              <Link
                key={p}
                href={href}
                className={`inline-flex size-9 items-center justify-center
                rounded-xl font-mono text-xs font-bold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : `border border-border bg-card text-foreground
                      hover:border-primary/40`
                }`}
              >
                {p}
              </Link>
            );
          })}

          {currentPage < totalPages && (
            <Link
              href={`/blog/page/${currentPage + 1}`}
              className="inline-flex items-center gap-1 rounded-xl border
                border-border bg-card px-3.5 py-2 text-xs font-semibold
                text-foreground hover:border-primary/40"
            >
              Trang tiếp
              <ChevronRight className="size-4" />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
