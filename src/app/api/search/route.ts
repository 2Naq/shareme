import { createSearchAPI } from "fumadocs-core/search/server";
import { getAllDocsPages } from "@/lib/source";
import { getAllBlogPosts } from "@/lib/blog";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

// Required for Next.js `output: 'export'` static generation of `/shareme/api/search`
export const revalidate = false;

/**
 * Compacts `structuredData.contents` by grouping table-cell fragments under the same heading
 * into a single concise block per heading (preventing 35,000+ micro-chunks from large PLC register tables
 * and keeping the static Orama JSON index ~2 MB instead of 46 MB).
 */
function compactStructuredData(raw: any): any {
  const headings = Array.isArray(raw?.headings) ? raw.headings : [];
  const rawContents = Array.isArray(raw?.contents) ? raw.contents : [];

  const grouped = new Map<string, string[]>();
  for (const item of rawContents) {
    const text = String(item?.content || "").trim();
    if (!text) continue;
    const key = item?.heading || "__root__";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(text);
  }

  const contents: { heading?: string; content: string }[] = [];
  for (const [key, parts] of grouped.entries()) {
    const merged = parts.join(" · ").slice(0, 900);
    if (!merged) continue;
    contents.push({
      ...(key !== "__root__" ? { heading: key } : {}),
      content: merged,
    });
  }

  return { headings, contents };
}

const server = createSearchAPI("advanced", {
  language: "english",
  indexes: async () => {
    const docIndexes = await Promise.all(
      getAllDocsPages().map(async ({ section, page }) => {
        const rawSd = (page.data as any).structuredData;
        const resolved =
          typeof rawSd === "function"
            ? await rawSd()
            : rawSd || { headings: [], contents: [] };
        return {
          id: page.url,
          title: page.data.title,
          description: page.data.description || "",
          url: page.url,
          tag: section,
          structuredData: compactStructuredData(resolved),
        };
      }),
    );

    const blogIndexes = await Promise.all(
      getAllBlogPosts().map(async (post) => {
        const rawSd = post.structuredData;
        const resolved =
          typeof rawSd === "function"
            ? await rawSd()
            : rawSd || { headings: [], contents: [] };
        return {
          id: post.url,
          title: post.title,
          description: post.description || "",
          url: post.url,
          tag: "blog",
          structuredData: compactStructuredData(resolved),
        };
      }),
    );

    const toolIndexes = TOOLS_REGISTRY.map((tool) => ({
      id: tool.path,
      title: `[Công cụ] ${tool.label}`,
      description: tool.shortDesc,
      url: tool.path,
      tag: "tools",
      structuredData: {
        headings: [{ id: "overview", content: tool.label }],
        contents: [
          {
            heading: "overview",
            content: `${tool.label}. ${tool.shortDesc}. Từ khóa: ${tool.keywords.join(", ")}`,
          },
        ],
      },
    }));

    return [...toolIndexes, ...docIndexes, ...blogIndexes];
  },
});

export const { staticGET: GET } = server;
