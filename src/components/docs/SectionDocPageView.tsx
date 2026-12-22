import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { ArrowRight, BookOpen, Tag } from "lucide-react";
import { getMDXComponents } from "@/components/mdx";
import {
  DOC_SECTIONS_META,
  type DocSectionId,
  getSectionSource,
} from "@/lib/source";
import { slugifyTag } from "@/lib/slugify-tag";
import { myData } from "@/constants/my-data";

export async function SectionDocPageView({
  section,
  slug,
}: {
  section: DocSectionId;
  slug?: string[];
}) {
  const source = getSectionSource(section);
  const meta = DOC_SECTIONS_META[section];

  // Section landing page (`/plc`, `/inverter`, `/other`) when no index.mdx is at root
  const page = source.getPage(slug);
  if (!page) {
    if (!slug || slug.length === 0) {
      const topPages = source.getPages().slice(0, 24);
      return (
        <DocsPage full={false}>
          <DocsTitle>{meta.label}</DocsTitle>
          <DocsDescription>{meta.description}</DocsDescription>
          <DocsBody>
            <div className="not-prose space-y-6">
              <div
                className="flex flex-wrap items-center gap-3 rounded-2xl border
                  border-primary/20 bg-primary/5 p-4"
              >
                <BookOpen className="size-5 text-primary" />
                <span className="text-sm text-foreground">
                  Xem toàn bộ sổ tay kỹ thuật được gom theo từng Thương hiệu tại{" "}
                  <Link
                    href="/docs"
                    className="font-semibold text-primary underline"
                  >
                    Trung tâm Tài liệu Hãng (/docs)
                  </Link>
                  .
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {topPages.map((p) => (
                  <Link
                    key={p.url}
                    href={p.url}
                    className="group flex flex-col justify-between rounded-xl
                      border border-border bg-card p-4 no-underline
                      transition-all hover:border-primary/50 hover:shadow-sm"
                  >
                    <div>
                      <div
                        className="text-sm font-semibold text-foreground
                          group-hover:text-primary"
                      >
                        {p.data.title}
                      </div>
                      {p.data.description && (
                        <p
                          className="mt-1 mb-0 line-clamp-2 text-xs
                            text-muted-foreground"
                        >
                          {p.data.description}
                        </p>
                      )}
                    </div>
                    <div
                      className="mt-3 inline-flex items-center gap-1 text-xs
                        font-medium text-primary"
                    >
                      Đọc tài liệu <ArrowRight className="size-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </DocsBody>
        </DocsPage>
      );
    }
    notFound();
  }

  const loaded =
    typeof (page.data as any).load === "function"
      ? await (page.data as any).load()
      : page.data;
  const MDX = loaded.body;
  const toc = loaded.toc;
  const rawTags = ((page.data as any).tags as string[] | undefined) || [];
  const sourcePath = (page.data as any).source_path as string | undefined;

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      tableOfContent={{
        style: "clerk",
      }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description && (
        <DocsDescription>{page.data.description}</DocsDescription>
      )}
      <DocsBody>
        <article className="docsearch-content">
          <MDX components={getMDXComponents()} />
        </article>

        {(rawTags.length > 0 || sourcePath) && (
          <div
            className="not-prose mt-10 flex flex-col gap-4 border-t
              border-border pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            {rawTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Tag className="mr-1 size-3.5 text-muted-foreground" />
                {rawTags.map((t) => {
                  const tSlug = slugifyTag(t);
                  return (
                    <Link
                      key={tSlug}
                      href={`/${section}/tags/${tSlug}`}
                      className="rounded-md border border-border bg-muted/50
                        px-2.5 py-0.5 text-xs font-medium text-muted-foreground
                        no-underline transition-colors hover:border-primary/40
                        hover:text-primary"
                    >
                      {t}
                    </Link>
                  );
                })}
              </div>
            )}

            {sourcePath && (
              <a
                href={`${myData.repo_url}/tree/main/content/${section}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-muted-foreground
                  hover:text-primary"
              >
                Chỉnh sửa trang này trên GitHub →
              </a>
            )}
          </div>
        )}
      </DocsBody>
    </DocsPage>
  );
}
