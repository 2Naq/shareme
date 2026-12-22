import React from "react";
import Link from "next/link";
import type { BlogAuthor } from "@/lib/blog";
import { withBasePath } from "@/lib/base-path";
import { SocialLinks } from "@/components/blog/SocialLinks";
import { cn } from "@/lib/utils";

export function getAuthorInitials(name?: string) {
  if (!name) return "AU";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AuthorAvatar({
  author,
  sizeClass = "size-14",
  showProRing = true,
  ringBgClass = "bg-card",
  className,
}: {
  author: BlogAuthor;
  sizeClass?: string;
  showProRing?: boolean;
  ringBgClass?: string;
  className?: string;
}) {
  const img = (
    <img
      src={withBasePath(author.image_url)}
      alt={author.name}
      className={cn(
        `aspect-square shrink-0 rounded-full border border-border/60 bg-muted
        object-cover select-none`,
        sizeClass,
        className,
      )}
    />
  );

  if (showProRing && author.isPro) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-full
          p-0.75 transition-transform duration-200"
        style={{
          background:
            "conic-gradient(from -45deg, #ea4335 0deg 90deg, #4285f4 90deg 180deg, #34a853 180deg 270deg, #fbbc04 270deg 360deg)",
        }}
      >
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full p-0.5",
            ringBgClass,
          )}
        >
          {img}
        </span>
      </span>
    );
  }

  return img;
}

export function AuthorCard({
  author,
  count,
  variant = "default",
  className,
}: {
  author: BlogAuthor;
  count?: number;
  variant?: "default" | "large" | "compact";
  className?: string;
}) {
  const isInternal = Boolean(author.page);
  const href = isInternal
    ? `/blog/authors/${author.slug}`
    : author.url || undefined;
  const avatarSize =
    variant === "large"
      ? "size-20"
      : variant === "compact"
        ? "size-10"
        : "size-14";

  const avatarNode = <AuthorAvatar author={author} sizeClass={avatarSize} />;

  const renderLinkWrapper = (children: React.ReactNode, linkClass: string) => {
    if (!href) return children;
    if (isInternal) {
      return (
        <Link href={href} className={linkClass}>
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        {children}
      </a>
    );
  };

  return (
    <div
      className={cn(
        `flex flex-col items-center justify-between rounded-2xl border
        border-border bg-card p-6 text-center shadow-2xs transition-all
        duration-200 hover:shadow-sm`,
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center",
          variant === "large" ? "gap-4" : "gap-3",
        )}
      >
        {renderLinkWrapper(
          avatarNode,
          "no-underline transition-transform hover:scale-103",
        )}

        <div className="flex flex-col items-center gap-1">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h3
              className={cn(
                "m-0 font-bold tracking-tight text-foreground",
                variant === "large" ? "text-xl" : "text-base",
              )}
            >
              {renderLinkWrapper(
                author.name,
                "text-inherit no-underline transition-colors hover:text-primary",
              )}
            </h3>
            {count !== undefined && (
              <span
                className="rounded-full bg-secondary px-2.5 py-0.5 text-xs
                  font-medium text-secondary-foreground"
              >
                {count} bài
              </span>
            )}
          </div>

          {author.title && (
            <p className="m-0 text-center text-xs text-muted-foreground">
              {author.title}
            </p>
          )}

          {variant === "large" && author.description && (
            <p
              className="m-0 mt-1 max-w-md text-center text-sm leading-relaxed
                text-muted-foreground"
            >
              {author.description}
            </p>
          )}
        </div>
      </div>

      {author.socials && Object.keys(author.socials).length > 0 && (
        <div className="mt-4 w-full">
          <SocialLinks socials={author.socials} />
        </div>
      )}
    </div>
  );
}
