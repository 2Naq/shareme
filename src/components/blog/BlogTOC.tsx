"use client";

import React from "react";
import type { TOCItemType } from "fumadocs-core/toc";
import { TOCProvider, TOCScrollArea } from "fumadocs-ui/components/toc";
import { TOCEmpty, TOCItem, TOCItems } from "fumadocs-ui/components/toc/clerk";
import { TextAlignStart } from "lucide-react";

export function BlogTOC({ toc }: { toc: TOCItemType[] }) {
  if (!toc || toc.length === 0) return null;

  return (
    <TOCProvider toc={toc}>
      <nav
        aria-label="Mục lục bài viết"
        className="sticky top-20 flex max-h-[calc(100vh-6rem)] flex-col"
      >
        <h3
          className="mb-2 inline-flex items-center gap-1.5 text-sm font-normal
            text-fd-muted-foreground"
        >
          <TextAlignStart className="size-4" />
          Mục lục bài viết
        </h3>
        <TOCScrollArea className="ms-px">
          <TOCItems>
            {toc.length === 0 && <TOCEmpty />}
            {toc.map((item) => (
              <TOCItem key={item.url} item={item} />
            ))}
          </TOCItems>
        </TOCScrollArea>
      </nav>
    </TOCProvider>
  );
}
