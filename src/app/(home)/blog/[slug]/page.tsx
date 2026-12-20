import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  ListTree,
  Tag,
} from 'lucide-react';
import { getAllBlogPosts, getBlogPostBySlug } from '@/lib/blog';
import { getMDXComponents } from '@/components/mdx';
import { withBasePath } from '@/lib/base-path';

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allPosts = getAllBlogPosts();
  const index = allPosts.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const post = allPosts[index];
  const newerPost = index > 0 ? allPosts[index - 1] : null;
  const olderPost = index < allPosts.length - 1 ? allPosts[index + 1] : null;
  const loaded = post.load ? await post.load() : { body: post.body, toc: post.toc };
  const MDX = loaded.body;
  const tocItems = Array.isArray(loaded.toc) ? loaded.toc : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Quay lại danh sách Blog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Main Article Column */}
        <div className="min-w-0 lg:col-span-9">
          <header className="border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-mono">
                <Calendar className="size-3.5 text-primary" />
                {post.date}
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/blog/tags/${tag.slug}`}
                  className="rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary hover:bg-primary/20"
                >
                  #{tag.label}
                </Link>
              ))}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {post.title}
            </h1>

            {post.description && (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {post.description}
              </p>
            )}

            {/* Author Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {post.authors.map((author) => (
                <div
                  key={author.key}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2"
                >
                  <img
                    src={withBasePath(author.image_url)}
                    alt={author.name}
                    className="size-9 rounded-full border border-border object-cover"
                  />
                  <div>
                    {author.page ? (
                      <Link
                        href={`/blog/authors/${author.slug}`}
                        className="text-xs font-bold text-foreground hover:text-primary"
                      >
                        {author.name}
                      </Link>
                    ) : (
                      <div className="text-xs font-bold text-foreground">{author.name}</div>
                    )}
                    {author.title && (
                      <div className="text-[11px] text-muted-foreground">{author.title}</div>
                    )}
                  </div>
                  {author.url && (
                    <a
                      href={author.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={author.url}
                      className="ml-1 text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </header>

          {/* Cover Image */}
          {post.image && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-muted">
              <img
                src={withBasePath(post.image)}
                alt={post.title}
                className="max-h-105 w-full object-cover"
              />
            </div>
          )}

          {/* MDX Content */}
          <article className="docsearch-content prose mt-8 max-w-none dark:prose-invert">
            <MDX components={getMDXComponents()} />
          </article>

          {/* Tags Footer */}
          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <Tag className="size-3.5" />
                Chủ đề bài viết:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/blog/tags/${tag.slug}`}
                  className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  #{tag.label}
                </Link>
              ))}
            </div>
          )}

          {/* Prev / Next Post Navigation */}
          {(newerPost || olderPost) && (
            <nav className="mt-8 grid grid-cols-1 gap-4 border-t border-border pt-8 sm:grid-cols-2">
              {newerPost ? (
                <Link
                  href={newerPost.url}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 no-underline transition-all hover:border-primary/50"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <ArrowLeft className="size-3.5" />
                    Bài mới hơn
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary">
                    {newerPost.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {olderPost && (
                <Link
                  href={olderPost.url}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 text-right no-underline transition-all hover:border-primary/50"
                >
                  <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-muted-foreground">
                    Bài cũ hơn
                    <ArrowRight className="size-3.5" />
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary">
                    {olderPost.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Sticky Table of Contents */}
        <aside className="hidden lg:col-span-3 lg:block">
          {tocItems.length > 0 && (
            <div className="sticky top-20 rounded-2xl border border-border bg-card/70 p-4 backdrop-blur-xs">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-foreground uppercase">
                <ListTree className="size-3.5 text-primary" />
                Mục Lục Bài Viết
              </div>
              <ul className="max-h-[calc(100vh-10rem)] space-y-1.5 overflow-y-auto pr-1 text-xs">
                {tocItems.map((item: any) => (
                  <li
                    key={item.url}
                    className={item.depth >= 3 ? 'pl-3.5' : ''}
                  >
                    <a
                      href={item.url}
                      className="block py-0.5 leading-snug text-muted-foreground transition-colors hover:text-primary"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: 'Bài viết không tồn tại' };

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      ...(post.image ? { images: [withBasePath(post.image)] } : {}),
    },
  };
}
