"use client";

import React from "react";
import Link from "next/link";
import type { BlogAuthor } from "@/lib/blog";
import { AuthorAvatar } from "@/components/blog/AuthorCard";
import { SocialLinks } from "@/components/blog/SocialLinks";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";

function AuthorTooltipBody({ author }: { author: BlogAuthor }) {
  const isInternal = Boolean(author.page);
  const href = isInternal
    ? `/blog/authors/${author.slug}`
    : author.url || undefined;

  const renderName = () => {
    const labelClass =
      "text-base font-bold text-foreground no-underline transition-colors hover:text-primary";
    if (!href)
      return (
        <span className="text-base font-bold text-foreground">
          {author.name}
        </span>
      );
    if (isInternal) {
      return (
        <Link href={href} className={labelClass}>
          {author.name}
        </Link>
      );
    }
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={labelClass}
      >
        {author.name}
      </a>
    );
  };

  return (
    <div className="flex flex-col items-center gap-2.5 text-center">
      {href ? (
        isInternal ? (
          <Link href={href} className="no-underline">
            <AuthorAvatar
              author={author}
              sizeClass="size-14"
              ringBgClass="bg-popover"
            />
          </Link>
        ) : (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline"
          >
            <AuthorAvatar
              author={author}
              sizeClass="size-14"
              ringBgClass="bg-popover"
            />
          </a>
        )
      ) : (
        <AuthorAvatar
          author={author}
          sizeClass="size-14"
          ringBgClass="bg-popover"
        />
      )}

      <div className="flex flex-col items-center gap-0.5">
        {renderName()}
        {author.title && (
          <p className="m-0 text-xs leading-snug text-muted-foreground">
            {author.title}
          </p>
        )}
      </div>

      {author.socials && Object.keys(author.socials).length > 0 && (
        <SocialLinks socials={author.socials} className="mt-1" />
      )}
    </div>
  );
}

export function AuthorAvatarStack({
  authors,
  maxVisible = 4,
  sizeClass = "size-8",
  showSingleName = false,
  className,
}: {
  authors: BlogAuthor[];
  maxVisible?: number;
  sizeClass?: string;
  showSingleName?: boolean;
  className?: string;
}) {
  if (!authors || authors.length === 0) return null;

  const visible = authors.slice(0, maxVisible);
  const hidden = authors.slice(maxVisible);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="flex items-center -space-x-2">
        {visible.map((author) => {
          const isInternal = Boolean(author.page);
          const href = isInternal
            ? `/blog/authors/${author.slug}`
            : author.url || undefined;

          const avatarImg = (
            <img
              src={withBasePath(author.image_url)}
              alt={author.name}
              className={cn(
                `aspect-square shrink-0 rounded-full bg-muted object-cover
                ring-2 ring-card transition-transform duration-150 hover:z-10
                hover:scale-110`,
                sizeClass,
              )}
            />
          );

          const triggerRender = href ? (
            isInternal ? (
              <Link
                href={href}
                aria-label={author.name}
                className="relative inline-flex rounded-full focus:z-10
                  focus:outline-hidden"
              />
            ) : (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={author.name}
                className="relative inline-flex rounded-full focus:z-10
                  focus:outline-hidden"
              />
            )
          ) : (
            <span
              role="button"
              tabIndex={0}
              aria-label={author.name}
              className="relative inline-flex cursor-pointer rounded-full
                focus:z-10 focus:outline-hidden"
            />
          );

          return (
            <HoverCard key={author.key}>
              <HoverCardTrigger
                delay={120}
                closeDelay={120}
                render={triggerRender}
              >
                {avatarImg}
              </HoverCardTrigger>
              <HoverCardContent
                side="top"
                align="start"
                sideOffset={8}
                className="w-72 rounded-2xl border border-border bg-popover p-4
                  shadow-xl ring-0"
              >
                <AuthorTooltipBody author={author} />
              </HoverCardContent>
            </HoverCard>
          );
        })}

        {hidden.length > 0 && (
          <HoverCard>
            <HoverCardTrigger
              delay={120}
              closeDelay={120}
              render={
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={`Xem thêm ${hidden.length} tác giả`}
                  className={cn(
                    `relative inline-flex shrink-0 cursor-pointer items-center
                    justify-center rounded-full bg-muted text-xs font-semibold
                    text-muted-foreground ring-2 ring-card transition-transform
                    hover:z-10 hover:scale-105`,
                    sizeClass,
                  )}
                />
              }
            >
              +{hidden.length}
            </HoverCardTrigger>
            <HoverCardContent
              side="top"
              align="start"
              sideOffset={8}
              className="w-72 rounded-2xl border border-border bg-popover p-3.5
                shadow-xl ring-0"
            >
              <div className="space-y-3">
                {hidden.map((author) => (
                  <div key={author.key} className="space-y-2">
                    <div className="flex items-center gap-2.5 text-left">
                      <AuthorAvatar
                        author={author}
                        sizeClass="size-9"
                        ringBgClass="bg-popover"
                      />
                      <div className="min-w-0 flex-1">
                        {author.page ? (
                          <Link
                            href={`/blog/authors/${author.slug}`}
                            className="block truncate text-sm font-bold
                              text-foreground no-underline hover:text-primary"
                          >
                            {author.name}
                          </Link>
                        ) : author.url ? (
                          <a
                            href={author.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block truncate text-sm font-bold
                              text-foreground no-underline hover:text-primary"
                          >
                            {author.name}
                          </a>
                        ) : (
                          <div
                            className="truncate text-sm font-bold
                              text-foreground"
                          >
                            {author.name}
                          </div>
                        )}
                        {author.title && (
                          <div
                            className="truncate text-[11px]
                              text-muted-foreground"
                          >
                            {author.title}
                          </div>
                        )}
                      </div>
                    </div>
                    {author.socials &&
                      Object.keys(author.socials).length > 0 && (
                        <SocialLinks
                          socials={author.socials}
                          className="justify-start"
                        />
                      )}
                  </div>
                ))}
              </div>
            </HoverCardContent>
          </HoverCard>
        )}
      </div>

      {showSingleName && authors.length === 1 && (
        <span className="truncate text-xs font-medium text-muted-foreground">
          {authors[0].name}
        </span>
      )}
    </div>
  );
}
