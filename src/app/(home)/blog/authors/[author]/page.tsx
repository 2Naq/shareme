import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getAllBlogAuthors, getPostsByAuthorSlug } from '@/lib/blog';
import { withBasePath } from '@/lib/base-path';
import { BlogPostCard } from '@/components/blog/BlogPostCard';

export default async function BlogAuthorDetailPage({
  params,
}: {
  params: Promise<{ author: string }>;
}) {
  const { author: authorSlug } = await params;
  const { author, posts } = getPostsByAuthorSlug(authorSlug);
  if (!author) notFound();

  const cards = posts.map((p) => ({
    slug: p.slug,
    url: p.url,
    title: p.title,
    description: p.description,
    date: p.date,
    image: p.image,
    authors: p.authors,
    tags: p.tags,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/blog/authors"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Tất cả tác giả
      </Link>

      <div className="mt-4 flex flex-col items-start gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <img
          src={withBasePath(author.image_url)}
          alt={author.name}
          className="size-20 shrink-0 rounded-full border-2 border-primary/30 object-cover"
        />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">{author.name}</h1>
            <span className="rounded-full bg-primary/10 px-3 py-0.5 font-mono text-xs font-semibold text-primary">
              {cards.length} bài viết
            </span>
          </div>
          {author.title && <p className="mt-1 text-sm font-medium text-primary">{author.title}</p>}
          {author.description && (
            <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{author.description}</p>
          )}
          {author.url && (
            <a
              href={author.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
            >
              {author.url} <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-border bg-card py-12 text-center text-sm text-muted-foreground">
          Tác giả này hiện chưa có bài viết được xuất bản.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((post) => (
            <BlogPostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

export function generateStaticParams() {
  return getAllBlogAuthors()
    .filter((a) => a.page)
    .map((a) => ({ author: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ author: string }>;
}): Promise<Metadata> {
  const { author: authorSlug } = await params;
  const { author, posts } = getPostsByAuthorSlug(authorSlug);
  if (!author) return { title: 'Tác giả' };
  return {
    title: `${author.name} — Tác Giả Blog (${posts.length} bài viết)`,
    description: author.description || `Các bài viết kỹ thuật của ${author.name} trên ShareMe.`,
  };
}
