import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BLOG_POSTS_PER_PAGE,
  getAllBlogPosts,
  getAllBlogTags,
} from "@/lib/blog";
import { BlogIndexView } from "@/components/blog/BlogIndexView";

export default async function BlogPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  const allPosts = getAllBlogPosts();
  const totalPages = Math.max(
    1,
    Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE),
  );

  if (!Number.isInteger(pageNum) || pageNum < 1 || pageNum > totalPages) {
    notFound();
  }

  const start = (pageNum - 1) * BLOG_POSTS_PER_PAGE;
  const pagePosts = allPosts
    .slice(start, start + BLOG_POSTS_PER_PAGE)
    .map((p) => ({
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
    <BlogIndexView
      posts={pagePosts}
      topTags={getAllBlogTags()}
      currentPage={pageNum}
      totalPages={totalPages}
      totalPosts={allPosts.length}
    />
  );
}

export function generateStaticParams() {
  const allPosts = getAllBlogPosts();
  const totalPages = Math.max(
    2,
    Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE),
  );
  const params: { page: string }[] = [];
  for (let p = 2; p <= totalPages; p++) {
    params.push({ page: String(p) });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `Blog Kỹ Thuật — Trang ${page}`,
    description: `Danh sách bài viết kỹ thuật tự động hóa trên ShareMe — Trang ${page}.`,
  };
}
