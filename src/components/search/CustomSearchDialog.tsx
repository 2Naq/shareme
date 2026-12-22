"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useStaticSearch } from "fumadocs-core/search/client";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import { liteClient } from "algoliasearch/lite";
import { Cloud, HardDrive, Wrench } from "lucide-react";
import { BASE_PATH, stripBasePath } from "@/lib/base-path";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

// Approved Algolia DocSearch credentials from ShareMe Docusaurus config
const ALGOLIA_APP_ID = "EN380UNNOE";
const ALGOLIA_SEARCH_KEY = "a21094e5e6565a08632d958eb85c8f49";
const ALGOLIA_INDEX_NAME = "Shareme";

const algoliaClient = liteClient(ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY);

interface NormalizedHit {
  id: string;
  type: "page" | "heading" | "text";
  content: string;
  url: string;
  breadcrumbs?: string[];
}

function normalizeAlgoliaUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl, "https://2naq.github.io");
    // Convert legacy `#/tools/...` hash URLs to clean Next.js `/tools/...` paths
    if (parsed.hash && parsed.hash.startsWith("#/tools/")) {
      const cleanTool = parsed.hash
        .replace(/^#/, "")
        .replace("/tools/qr-code-scanner", "/tools/qr-scanner")
        .replace(/\/tools\/qr-code$/, "/tools/qr-generator");
      return cleanTool;
    }
    const cleanPath = stripBasePath(parsed.pathname);
    return `${cleanPath}${parsed.hash || ""}`;
  } catch {
    return stripBasePath(rawUrl);
  }
}

export default function CustomSearchDialog(props: SharedProps) {
  const [engine, setEngine] = useState<"hybrid" | "static">("hybrid");
  const [algoliaResults, setAlgoliaResults] = useState<NormalizedHit[]>([]);
  const [algoliaLoading, setAlgoliaLoading] = useState(false);

  // Fumadocs Static Orama client reading `/shareme/api/search`
  const staticSearch = useStaticSearch({
    from: `${BASE_PATH}/api/search`,
  });

  const queryText = staticSearch.search;

  // Query approved Algolia `Shareme` DocSearch index when online & in hybrid mode
  useEffect(() => {
    const q = queryText.trim();
    if (
      !q ||
      engine === "static" ||
      (typeof navigator !== "undefined" && !navigator.onLine)
    ) {
      setAlgoliaResults([]);
      setAlgoliaLoading(false);
      return;
    }

    let cancelled = false;
    setAlgoliaLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await algoliaClient.searchForHits<Record<string, any>>({
          requests: [
            {
              indexName: ALGOLIA_INDEX_NAME,
              query: q,
              hitsPerPage: 12,
            },
          ],
        });

        if (cancelled) return;
        const rawHits = res.results?.[0]?.hits || [];
        const seen = new Set<string>();
        const mapped: NormalizedHit[] = [];

        for (const hit of rawHits) {
          const h = hit.hierarchy || {};
          const title =
            h.lvl3 ||
            h.lvl2 ||
            h.lvl1 ||
            h.lvl0 ||
            hit.title ||
            hit.content ||
            "Tài liệu kỹ thuật";
          const crumbs = [h.lvl0, h.lvl1, h.lvl2].filter(Boolean);
          const url = normalizeAlgoliaUrl(String(hit.url || "/"));
          const dedupeKey = `${url}::${title}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);

          mapped.push({
            id: `algolia:${hit.objectID || dedupeKey}`,
            type: h.lvl2 || h.lvl3 ? "heading" : "page",
            content: hit.content
              ? `${title} — ${String(hit.content).slice(0, 90)}`
              : String(title),
            url,
            ...(crumbs.length > 0 ? { breadcrumbs: crumbs } : {}),
          });
        }

        setAlgoliaResults(mapped);
      } catch {
        // Gracefully fall back to Static Orama if offline or Algolia unreachable
        if (!cancelled) setAlgoliaResults([]);
      } finally {
        if (!cancelled) setAlgoliaLoading(false);
      }
    }, 140);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [queryText, engine]);

  // Merge instant Tool matches + Static Orama + Algolia results without duplicates
  const mergedItems = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return null;

    const toolMatches: NormalizedHit[] = TOOLS_REGISTRY.filter(
      (t) =>
        t.label.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.keywords.some((kw) => kw.includes(q)),
    )
      .slice(0, 5)
      .map((t) => ({
        id: `tool:${t.slug}`,
        type: "page",
        content: `🛠️ ${t.label} — ${t.shortDesc}`,
        url: t.path,
        breadcrumbs: ["Công cụ Kỹ thuật"],
      }));

    const oramaItems: NormalizedHit[] = Array.isArray(staticSearch.data?.items)
      ? (staticSearch.data.items.filter(
          (it: any) => it.type !== "table",
        ) as any[])
      : [];

    const combined: NormalizedHit[] = [];
    const seenUrls = new Set<string>();

    const pushUnique = (item: NormalizedHit) => {
      const cleanUrl = stripBasePath(item.url);
      const key = `${cleanUrl}::${item.type}`;
      if (seenUrls.has(key)) return;
      seenUrls.add(key);
      combined.push({ ...item, url: cleanUrl });
    };

    toolMatches.forEach(pushUnique);
    if (engine === "hybrid") {
      algoliaResults.forEach(pushUnique);
    }
    oramaItems.forEach(pushUnique);

    return combined;
  }, [queryText, algoliaResults, staticSearch.data, engine]);

  return (
    <SearchDialog
      search={staticSearch.search}
      onSearchChange={staticSearch.onSearchChange}
      isLoading={staticSearch.isLoading || algoliaLoading}
      data={staticSearch.data}
      error={staticSearch.error}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>

        <SearchDialogList items={mergedItems} />

        <SearchDialogFooter
          className="flex flex-wrap items-center justify-between gap-2 text-xs
            text-muted-foreground"
        >
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setEngine("hybrid")}
              className={`inline-flex cursor-pointer items-center gap-1
                rounded-md px-2 py-1 font-medium transition-colors ${
                  engine === "hybrid"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted"
                }`}
            >
              <Cloud className="size-3.5" />
              Algolia + Orama
            </button>
            <button
              type="button"
              onClick={() => setEngine("static")}
              className={`inline-flex cursor-pointer items-center gap-1
                rounded-md px-2 py-1 font-medium transition-colors ${
                  engine === "static"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted"
                }`}
            >
              <HardDrive className="size-3.5" />
              Offline Index
            </button>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px]">
            <Wrench className="size-3" />
            PLC · Inverter · Servo · Blog · Tools
          </span>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
