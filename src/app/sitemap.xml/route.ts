import { FULL_SITE_URL } from "@/lib/base-path";
import {
  type DocSectionId,
  getAllDocsPages,
  getSectionTags,
} from "@/lib/source";
import {
  BLOG_POSTS_PER_PAGE,
  getAllBlogAuthors,
  getAllBlogPosts,
  getAllBlogTags,
} from "@/lib/blog";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";
import generatedCategories from "@/data/generated-categories.json";

export const revalidate = false;

export async function GET() {
  const urls = new Set<string>([
    "/",
    "/docs",
    "/about",
    "/privacy",
    "/terms",
    "/pwa",
    "/search",
    "/markdown-page",
    "/plc",
    "/inverter",
    "/other",
    "/plc/tags",
    "/inverter/tags",
    "/other/tags",
    "/blog",
    "/blog/authors",
    "/blog/tags",
    "/blog/archive",
    "/tools",
  ]);

  // Docs pages
  for (const { page } of getAllDocsPages()) {
    urls.add(page.url);
  }

  // Docs generated-index categories
  for (const cat of generatedCategories as { url: string }[]) {
    urls.add(cat.url);
  }

  // Docs tag pages
  for (const sec of ["plc", "inverter", "other"] as DocSectionId[]) {
    for (const tag of getSectionTags(sec)) {
      urls.add(`/${sec}/tags/${tag.slug}`);
    }
  }

  // Blog posts + pagination + authors + tags
  const posts = getAllBlogPosts();
  for (const post of posts) {
    urls.add(post.url);
  }
  const totalPages = Math.ceil(posts.length / BLOG_POSTS_PER_PAGE);
  for (let p = 2; p <= totalPages; p++) {
    urls.add(`/blog/page/${p}`);
  }
  for (const author of getAllBlogAuthors()) {
    if (author.page) urls.add(`/blog/authors/${author.slug}`);
  }
  for (const tag of getAllBlogTags()) {
    urls.add(`/blog/tags/${tag.slug}`);
  }

  // Engineering tools
  for (const tool of TOOLS_REGISTRY) {
    urls.add(tool.path);
  }

  const today = new Date().toISOString().slice(0, 10);
  const sortedUrls = Array.from(urls).sort();

  const entries = sortedUrls
    .map((u) => {
      const loc = u === "/" ? `${FULL_SITE_URL}/` : `${FULL_SITE_URL}${u}`;
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
