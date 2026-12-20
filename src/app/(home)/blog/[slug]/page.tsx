import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Tag } from "lucide-react";
import { getAllBlogPosts, getBlogPostBySlug } from "@/lib/blog";
import { getMDXComponents } from "@/components/mdx";
import { withBasePath } from "@/lib/base-path";
import { AuthorAvatar } from "@/components/blog/AuthorCard";
import { AuthorAvatarStack } from "@/components/blog/AuthorAvatarStack";
import { SocialLinks } from "@/components/blog/SocialLinks";
import { BlogTOC } from "@/components/blog/BlogTOC";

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
  const loaded = post.load
    ? await post.load()
    : { body: post.body, toc: post.toc };
  const MDX = loaded.body;
  const tocItems = Array.isArray(loaded.toc) ? loaded.toc : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Link
          href="/blog"
          className="text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Quay lại danh sách Blog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Main Article Column */}
        <div className="min-w-0 lg:col-span-9">
          <header className="border-border border-b pb-6">
            <div className="text-muted-foreground flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1 font-mono">
                <Calendar className="text-primary size-3.5" />
                {post.date}
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/blog/tags/${tag.slug}`}
                  className="bg-primary/10 text-primary hover:bg-primary/20 rounded-md px-2.5 py-0.5 text-xs font-medium"
                >
                  #{tag.label}
                </Link>
              ))}
            </div>

            <h1 className="text-foreground mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
              {post.title}
            </h1>

            {post.description && (
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
                {post.description}
              </p>
            )}

            {/* Author Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              {/* {post.authors.length === 1 ? (
                post.authors.map((author) => (
                  <div
                    key={author.key}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2.5"
                  >
                    <AuthorAvatar author={author} sizeClass="size-10" />
                    <div className="min-w-0">
                      {author.page ? (
                        <Link
                          href={`/blog/authors/${author.slug}`}
                          className="text-sm font-bold text-foreground no-underline hover:text-primary"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        <div className="text-sm font-bold text-foreground">{author.name}</div>
                      )}
                      {author.title && (
                        <div className="text-xs text-muted-foreground">{author.title}</div>
                      )}
                    </div>
                    {author.socials && Object.keys(author.socials).length > 0 && (
                      <SocialLinks socials={author.socials} className="sm:ml-2" />
                    )}
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2.5">
                  <AuthorAvatarStack authors={post.authors} maxVisible={4} sizeClass="size-9" />
                  <span className="text-xs text-muted-foreground">
                    {post.authors.length} tác giả (di chuột vào avatar để xem thông tin & liên hệ)
                  </span>
                </div>
              )} */}

              <>
                {post.authors.map((author) => (
                  <div
                    key={author.key}
                    className="border-border bg-card flex w-full flex-col items-center justify-center gap-3 rounded-2xl border px-4 py-2.5 md:min-h-42 md:w-fit md:min-w-55"
                  >
                    <div className="flex size-12.5 shrink-0 items-center justify-center">
                      <AuthorAvatar author={author} sizeClass="size-10" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col items-center justify-center">
                      {author.page ? (
                        <Link
                          href={`/blog/authors/${author.slug}`}
                          className="text-foreground hover:text-primary text-sm font-bold no-underline"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        <div className="text-foreground text-sm font-bold">
                          {author.name}
                        </div>
                      )}
                      {author.title && (
                        <div className="text-muted-foreground line-clamp-2 w-fit text-xs wrap-break-word md:max-w-55">
                          {author.title}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0">
                      {author.socials &&
                        Object.keys(author.socials).length > 0 && (
                          <SocialLinks
                            isShowLabel={false}
                            socials={author.socials}
                            className="sm:ml-2"
                          />
                        )}
                    </div>
                  </div>
                ))}
              </>
            </div>
          </header>

          {/* Cover Image */}
          {post.image && (
            <div className="border-border bg-muted mt-6 overflow-hidden rounded-2xl border">
              <img
                src={withBasePath(post.image)}
                alt={post.title}
                className="max-h-105 w-full object-cover"
              />
            </div>
          )}

          {/* MDX Content */}
          <article className="docsearch-content dark:prose-invert prose mt-8 max-w-none">
            <MDX components={getMDXComponents()} />
          </article>

          {/* Tags Footer */}
          {post.tags.length > 0 && (
            <div className="border-border mt-10 flex flex-wrap items-center gap-2 border-t pt-6">
              <span className="text-muted-foreground inline-flex items-center gap-1 text-xs font-semibold">
                <Tag className="size-3.5" />
                Chủ đề bài viết:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag.slug}
                  href={`/blog/tags/${tag.slug}`}
                  className="border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
                >
                  #{tag.label}
                </Link>
              ))}
            </div>
          )}

          {/* Prev / Next Post Navigation */}
          {(newerPost || olderPost) && (
            <nav className="border-border mt-8 grid grid-cols-1 gap-4 border-t pt-8 sm:grid-cols-2">
              {newerPost ? (
                <Link
                  href={newerPost.url}
                  className="group border-border bg-card hover:border-primary/50 flex flex-col justify-between rounded-2xl border p-4 no-underline transition-all"
                >
                  <span className="text-muted-foreground inline-flex items-center gap-1 text-xs font-medium">
                    <ArrowLeft className="size-3.5" />
                    Bài mới hơn
                  </span>
                  <span className="text-foreground group-hover:text-primary mt-1.5 line-clamp-2 text-sm font-bold">
                    {newerPost.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {olderPost && (
                <Link
                  href={olderPost.url}
                  className="group border-border bg-card hover:border-primary/50 flex flex-col justify-between rounded-2xl border p-4 text-right no-underline transition-all"
                >
                  <span className="text-muted-foreground inline-flex items-center justify-end gap-1 text-xs font-medium">
                    Bài cũ hơn
                    <ArrowRight className="size-3.5" />
                  </span>
                  <span className="text-foreground group-hover:text-primary mt-1.5 line-clamp-2 text-sm font-bold">
                    {olderPost.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Sticky Table of Contents (Fumadocs Clerk style matching Docs) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <BlogTOC toc={tocItems} />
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
  if (!post) return { title: "Bài viết không tồn tại" };

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      ...(post.image ? { images: [withBasePath(post.image)] } : {}),
    },
  };
}
