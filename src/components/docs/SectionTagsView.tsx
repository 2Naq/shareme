import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { ArrowLeft, FileText, Tag } from "lucide-react";
import {
  DOC_SECTIONS_META,
  type DocSectionId,
  getSectionTags,
} from "@/lib/source";

export function SectionTagsIndexView({ section }: { section: DocSectionId }) {
  const tags = getSectionTags(section);
  const meta = DOC_SECTIONS_META[section];

  return (
    <DocsPage full={false}>
      <DocsTitle>Thẻ chủ đề — {meta.shortLabel}</DocsTitle>
      <DocsDescription>
        Tra cứu nhanh {tags.length} từ khóa kỹ thuật trong phân hệ {meta.label}.
      </DocsDescription>
      <DocsBody>
        <div className="not-prose flex flex-wrap gap-2.5">
          {tags.map((t) => (
            <Link
              key={t.slug}
              href={`/${section}/tags/${t.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border
                border-border bg-card px-3.5 py-2 text-sm font-medium
                text-foreground no-underline transition-all
                hover:border-primary/50 hover:text-primary"
            >
              <Tag className="size-3.5 text-primary" />
              <span>{t.label}</span>
              <span
                className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs
                  text-muted-foreground"
              >
                {t.count}
              </span>
            </Link>
          ))}
        </div>
      </DocsBody>
    </DocsPage>
  );
}

export function SectionTagDetailView({
  section,
  tagSlug,
}: {
  section: DocSectionId;
  tagSlug: string;
}) {
  const tags = getSectionTags(section);
  const found = tags.find((t) => t.slug === tagSlug);
  if (!found) notFound();

  return (
    <DocsPage full={false}>
      <DocsTitle>
        {found.count} tài liệu gắn thẻ &ldquo;{found.label}&rdquo;
      </DocsTitle>
      <DocsDescription>
        Danh sách tài liệu thuộc phân hệ {DOC_SECTIONS_META[section].shortLabel}
        .
      </DocsDescription>
      <DocsBody>
        <div className="not-prose space-y-4">
          <Link
            href={`/${section}/tags`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold
              text-primary no-underline hover:underline"
          >
            <ArrowLeft className="size-3.5" /> Xem tất cả thẻ trong{" "}
            {DOC_SECTIONS_META[section].shortLabel}
          </Link>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {found.pages.map((p) => (
              <Link
                key={p.url}
                href={p.url}
                className="group flex flex-col justify-between rounded-xl border
                  border-border bg-card p-4 no-underline transition-all
                  hover:border-primary/50 hover:shadow-sm"
              >
                <div>
                  <div
                    className="flex items-center gap-2 text-sm font-semibold
                      text-foreground group-hover:text-primary"
                  >
                    <FileText className="size-4 shrink-0 text-primary" />
                    <span>{p.title}</span>
                  </div>
                  {p.description && (
                    <p
                      className="mt-1.5 mb-0 line-clamp-2 text-xs
                        text-muted-foreground"
                    >
                      {p.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </DocsBody>
    </DocsPage>
  );
}
