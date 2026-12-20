import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from 'lucide-react';
import { getAllBlogAuthors, getPostsByAuthorSlug } from '@/lib/blog';
import { withBasePath } from '@/lib/base-path';

export const metadata: Metadata = {
  title: 'Đội Ngũ Tác Giả — Blog Kỹ Thuật',
  description: 'Danh sách tác giả và kỹ sư đóng góp bài viết kỹ thuật trên ShareMe.',
};

export default function BlogAuthorsIndexPage() {
  const authors = getAllBlogAuthors().filter((a) => a.page);

  const enriched = authors
    .map((author) => ({
      author,
      postCount: getPostsByAuthorSlug(author.slug).posts.length,
    }))
    .sort((a, b) => b.postCount - a.postCount);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Quay lại Blog
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Tác Giả & Người Đóng Góp
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Đội ngũ biên soạn tài liệu và chia sẻ bài viết thực chiến trên hệ sinh thái ShareMe.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {enriched.map(({ author, postCount }) => (
          <div
            key={author.key}
            className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs transition-all hover:border-primary/40"
          >
            <div>
              <div className="flex items-center gap-4">
                <img
                  src={withBasePath(author.image_url)}
                  alt={author.name}
                  className="size-14 shrink-0 rounded-full border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/blog/authors/${author.slug}`}
                    className="block truncate text-lg font-bold text-foreground hover:text-primary"
                  >
                    {author.name}
                  </Link>
                  {author.title && (
                    <div className="truncate text-xs font-medium text-primary">{author.title}</div>
                  )}
                  <div className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                    <FileText className="size-3" />
                    {postCount} bài viết
                  </div>
                </div>
              </div>

              {author.description && (
                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {author.description}
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5">
              {author.url ? (
                <a
                  href={author.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  Website <ExternalLink className="size-3" />
                </a>
              ) : (
                <span />
              )}

              <Link
                href={`/blog/authors/${author.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Xem bài viết <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
