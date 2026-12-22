import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import { ArrowRight, FileText, FolderOpen } from "lucide-react";
import generatedCategories from "@/data/generated-categories.json";
import type { DocSectionId } from "@/lib/source";

interface CategoryRecord {
  section: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  items: {
    title: string;
    label: string;
    description: string;
    href: string;
    isFolder: boolean;
  }[];
}

export function getCategoriesForSection(
  section: DocSectionId,
): CategoryRecord[] {
  return (generatedCategories as CategoryRecord[]).filter(
    (c) => c.section === section,
  );
}

export function SectionCategoryView({
  section,
  slug,
}: {
  section: DocSectionId;
  slug: string;
}) {
  const cat = getCategoriesForSection(section).find((c) => c.slug === slug);
  if (!cat) notFound();

  return (
    <DocsPage full={false}>
      <DocsTitle>{cat.title}</DocsTitle>
      {cat.description && <DocsDescription>{cat.description}</DocsDescription>}
      <DocsBody>
        <div className="not-prose grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {cat.items.map((item) => (
            <Link
              key={item.href + item.label}
              href={item.href}
              className="group flex flex-col justify-between rounded-xl border
                border-border bg-card p-4 no-underline shadow-2xs transition-all
                hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div
                  className="flex items-center gap-2 text-sm font-bold
                    text-foreground group-hover:text-primary"
                >
                  {item.isFolder ? (
                    <FolderOpen className="size-4 shrink-0 text-amber-500" />
                  ) : (
                    <FileText className="size-4 shrink-0 text-primary" />
                  )}
                  <span className="line-clamp-2">
                    {item.label || item.title}
                  </span>
                </div>
                {item.description && (
                  <p
                    className="mt-2 mb-0 line-clamp-2 text-xs leading-relaxed
                      text-muted-foreground"
                  >
                    {item.description}
                  </p>
                )}
              </div>
              <div
                className="mt-3 inline-flex items-center gap-1 text-xs
                  font-medium text-primary"
              >
                Xem chi tiết{" "}
                <ArrowRight
                  className="size-3.5 transition-transform
                    group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          ))}
        </div>
      </DocsBody>
    </DocsPage>
  );
}
