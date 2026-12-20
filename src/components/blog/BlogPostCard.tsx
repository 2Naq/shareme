import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import type { BlogAuthor } from '@/lib/blog';
import { withBasePath } from '@/lib/base-path';

export interface SerializableBlogPost {
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string;
  image?: string;
  authors: BlogAuthor[];
  tags: { slug: string; label: string }[];
}

export function BlogPostCard({
  post,
  featured = false,
}: {
  post: SerializableBlogPost;
  featured?: boolean;
}) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs transition-all hover:border-primary/50 hover:shadow-md ${
        featured ? 'md:col-span-2 md:flex-row' : ''
      }`}
    >
      {post.image && (
        <Link
          href={post.url}
          className={`relative block overflow-hidden border-border bg-muted ${
            featured
              ? 'aspect-16/9 w-full border-b md:aspect-auto md:w-1/2 md:border-r md:border-b-0'
              : 'aspect-16/9 w-full border-b'
          }`}
        >
          <img
            src={withBasePath(post.image)}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-mono">
              <Calendar className="size-3.5" />
              {post.date}
            </span>
            {post.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag.slug}
                href={`/blog/tags/${tag.slug}`}
                className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20"
              >
                #{tag.label}
              </Link>
            ))}
          </div>

          <Link href={post.url} className="mt-2.5 block no-underline">
            <h2
              className={`font-bold leading-snug text-foreground transition-colors group-hover:text-primary ${
                featured ? 'text-xl sm:text-2xl' : 'line-clamp-2 text-base sm:text-lg'
              }`}
            >
              {post.title}
            </h2>
          </Link>

          {post.description && (
            <p
              className={`mt-2 leading-relaxed text-muted-foreground ${
                featured ? 'line-clamp-3 text-sm' : 'line-clamp-2 text-xs sm:text-sm'
              }`}
            >
              {post.description}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {post.authors.map((author) => (
              <div key={author.key} className="flex items-center gap-1.5">
                <img
                  src={withBasePath(author.image_url)}
                  alt={author.name}
                  className="size-5 rounded-full border border-border object-cover"
                />
                {author.page ? (
                  <Link
                    href={`/blog/authors/${author.slug}`}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    {author.name}
                  </Link>
                ) : (
                  <span className="text-xs font-medium text-muted-foreground">{author.name}</span>
                )}
              </div>
            ))}
          </div>

          <Link
            href={post.url}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary"
          >
            Đọc bài <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
