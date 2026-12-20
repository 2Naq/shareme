import React from "react";
import type { Metadata } from "next";
import {
  BLOG_POSTS_PER_PAGE,
  getAllBlogPosts,
  getAllBlogTags,
} from "@/lib/blog";
import { BlogIndexView } from "@/components/blog/BlogIndexView";

export const metadata: Metadata = {
  title: "Blog Kỹ Thuật Tự Động Hóa",
  description:
    "Bài viết chuyên sâu về lập trình PLC, Servo EtherCAT, Biến tần, Modbus RS-485, điều khiển PID và thiết kế điện công nghiệp.",
};

export default function BlogRootPage() {
  const allPosts = getAllBlogPosts();
  const topTags = getAllBlogTags();
  const totalPages = Math.max(
    1,
    Math.ceil(allPosts.length / BLOG_POSTS_PER_PAGE),
  );

  const pagePosts = allPosts.slice(0, BLOG_POSTS_PER_PAGE).map((p) => ({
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
      topTags={topTags}
      currentPage={1}
      totalPages={totalPages}
      totalPosts={allPosts.length}
    />
  );
}
