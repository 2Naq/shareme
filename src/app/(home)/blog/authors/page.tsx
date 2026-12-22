import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getAllBlogAuthors, getPostsByAuthorSlug } from "@/lib/blog";
import { AuthorCard } from "@/components/blog/AuthorCard";
import AboutHighlight from "@/components/AboutHighlight";

export const metadata: Metadata = {
  title: "Tác giả — Blog Kỹ Thuật",
  description:
    "Danh sách tác giả và kỹ sư đóng góp bài viết kỹ thuật trên ShareMe.",
};

export default function BlogAuthorsIndexPage() {
  const authors = getAllBlogAuthors();

  const enriched = authors.map((author) => ({
    author,
    postCount: getPostsByAuthorSlug(author.slug).posts.length,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold
          text-muted-foreground no-underline hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Quay lại Blog
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <h1 className="m-0 text-3xl font-bold text-foreground">Tác giả</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Những người đóng góp nội dung cho blog{" "}
          <AboutHighlight
            className="relative mx-1 inline px-1.5 py-0.5 font-medium
              before:absolute before:inset-0 before:block before:-skew-y-2
              before:rounded before:bg-green-500"
            text="shareme"
          />
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {enriched.map(({ author, postCount }) => (
          <AuthorCard key={author.key} author={author} count={postCount} />
        ))}
      </div>
    </div>
  );
}
