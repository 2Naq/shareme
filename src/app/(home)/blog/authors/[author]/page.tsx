import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAllBlogAuthors, getPostsByAuthorSlug } from "@/lib/blog";
import { AuthorCard } from "@/components/blog/AuthorCard";
import { BlogPostCard } from "@/components/blog/BlogPostCard";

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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        <AuthorCard author={author} count={cards.length} variant="large" />
      </div>

      <div className="mt-4 flex justify-center border-b border-border pb-8">
        <Link
          href="/blog/authors"
          className="inline-flex items-center gap-1.5 rounded-lg border
            border-border bg-card px-4 py-2 text-xs font-medium
            text-muted-foreground no-underline transition-colors hover:bg-muted
            hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Xem tất cả tác giả
        </Link>
      </div>

      {cards.length === 0 ? (
        <div
          className="mt-8 rounded-2xl border border-border bg-card py-12
            text-center text-sm text-muted-foreground"
        >
          Tác giả này hiện chưa có bài viết được xuất bản.
        </div>
      ) : (
        <div className="mt-8">
          <h2 className="mb-6 text-xl font-bold text-foreground">
            Bài viết ({cards.length})
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cards.map((post) => (
              <BlogPostCard key={post.slug} post={post} />
            ))}
          </div>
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
  if (!author) return { title: "Tác giả" };
  return {
    title: `${author.name} — Tác Giả Blog (${posts.length} bài viết)`,
    description:
      author.description ||
      `Các bài viết kỹ thuật của ${author.name} trên ShareMe.`,
  };
}
