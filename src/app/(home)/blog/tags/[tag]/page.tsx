import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Tag } from "lucide-react";
import { getAllBlogTags, getPostsByTagSlug } from "@/lib/blog";
import { BlogPostCard } from "@/components/blog/BlogPostCard";

export default async function BlogTagDetailPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag: tagSlug } = await params;
  const { tag, posts } = getPostsByTagSlug(tagSlug);
  if (!tag) notFound();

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
        href="/blog/tags"
        className="inline-flex items-center gap-1.5 text-xs font-semibold
          text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Tất cả chủ đề Blog
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <div
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/10
            px-3 py-1 font-mono text-xs font-semibold text-primary"
        >
          <Tag className="size-3.5" />
          {cards.length} bài viết
        </div>
        <h1
          className="mt-2.5 text-3xl font-extrabold tracking-tight
            text-foreground"
        >
          Chủ đề: #{tag.label}
        </h1>
        {tag.description && (
          <p className="mt-2 text-sm text-muted-foreground">
            {tag.description}
          </p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((post) => (
          <BlogPostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return getAllBlogTags().map((t) => ({ tag: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag: tagSlug } = await params;
  const { tag, posts } = getPostsByTagSlug(tagSlug);
  if (!tag) return { title: "Chủ đề Blog" };
  return {
    title: `#${tag.label} (${posts.length} bài viết) — Blog Kỹ Thuật`,
    description: tag.description,
  };
}
