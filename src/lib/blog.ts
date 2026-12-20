import { blogPosts } from "@/lib/collections";
import authorsData from "@/data/blog-authors.json";
import tagsMetaData from "@/data/blog-tags-meta.json";
import { slugifyTag } from "@/lib/slugify-tag";

export const BLOG_POSTS_PER_PAGE = 24;

export interface BlogAuthor {
  key: string;
  slug: string;
  name: string;
  title: string;
  description: string;
  url: string;
  image_url: string;
  email: string;
  page: boolean;
  isPro?: boolean;
  socials: Record<string, string>;
}

export interface BlogTagInfo {
  slug: string;
  label: string;
  description: string;
  count: number;
}

export interface BlogPostEntry {
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string;
  image?: string;
  authors: BlogAuthor[];
  tags: { slug: string; label: string }[];
  body?: any;
  toc?: any[];
  load?: () => Promise<{ body: any; toc: any[]; structuredData?: any }>;
  structuredData: any;
}

const authorsList: BlogAuthor[] = authorsData as BlogAuthor[];
const tagsMeta = tagsMetaData as Record<
  string,
  { label?: string; permalink?: string; description?: string }
>;

export function getAllBlogAuthors(): BlogAuthor[] {
  return authorsList;
}

export function getBlogAuthorByKey(key: string): BlogAuthor {
  const found = authorsList.find((a) => a.key === key || a.slug === key);
  if (found) return found;
  return {
    key,
    slug: key,
    name: key,
    title: "Contributor",
    description: "",
    url: "",
    image_url: "https://github.com/2Naq.png",
    email: "",
    page: true,
    socials: {},
  };
}

export function getBlogAuthorBySlug(slug: string): BlogAuthor | undefined {
  return authorsList.find((a) => a.slug === slug || a.key === slug);
}

let cachedPosts: BlogPostEntry[] | null = null;

export function getAllBlogPosts(): BlogPostEntry[] {
  if (cachedPosts) return cachedPosts;

  const rawEntries = Array.isArray((blogPosts as any).entries)
    ? (blogPosts as any).entries
    : Array.isArray(blogPosts)
      ? blogPosts
      : [];
  const entries: BlogPostEntry[] = rawEntries.map((post: any) => {
    const slug = String(post.slug || "").trim();
    const rawDate =
      post.date instanceof Date
        ? post.date.toISOString().slice(0, 10)
        : String(post.date || "2026-01-01").slice(0, 10);

    const authorKeys: string[] = Array.isArray(post.authors)
      ? post.authors
      : ["an"];
    const resolvedAuthors = authorKeys.map((k) => getBlogAuthorByKey(k));

    const rawTags: string[] = Array.isArray(post.tags) ? post.tags : [];
    const seenTagSlugs = new Set<string>();
    const resolvedTags: { slug: string; label: string }[] = [];

    for (const rawTag of rawTags) {
      const tSlug = slugifyTag(rawTag, tagsMeta);
      if (seenTagSlugs.has(tSlug)) continue;
      seenTagSlugs.add(tSlug);
      const meta = tagsMeta[rawTag] || tagsMeta[rawTag.toLowerCase()];
      resolvedTags.push({
        slug: tSlug,
        label: meta?.label || rawTag,
      });
    }

    return {
      slug,
      url: `/blog/${slug}`,
      title: post.title,
      description: post.description || "",
      date: rawDate,
      image: post.image,
      authors: resolvedAuthors,
      tags: resolvedTags,
      body: post.body,
      toc: post.toc || [],
      load: typeof post.load === "function" ? post.load.bind(post) : undefined,
      structuredData: post.structuredData,
    };
  });

  entries.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.slug.localeCompare(b.slug);
  });

  cachedPosts = entries;
  return entries;
}

export function getBlogPostBySlug(slug: string): BlogPostEntry | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}

export function getAllBlogTags(): BlogTagInfo[] {
  const map = new Map<string, BlogTagInfo>();
  for (const post of getAllBlogPosts()) {
    for (const tag of post.tags) {
      if (!map.has(tag.slug)) {
        const metaEntry = Object.values(tagsMeta).find(
          (m) =>
            m.permalink?.replace(/^\/+|\/+$/g, "") === tag.slug ||
            m.label === tag.label,
        );
        map.set(tag.slug, {
          slug: tag.slug,
          label: tag.label,
          description:
            metaEntry?.description ||
            `Các bài viết kỹ thuật thuộc chủ đề ${tag.label}`,
          count: 0,
        });
      }
      map.get(tag.slug)!.count++;
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.slug.localeCompare(b.slug),
  );
}

export function getPostsByTagSlug(tagSlug: string): {
  tag: BlogTagInfo | undefined;
  posts: BlogPostEntry[];
} {
  const tag = getAllBlogTags().find((t) => t.slug === tagSlug);
  const posts = getAllBlogPosts().filter((p) =>
    p.tags.some((t) => t.slug === tagSlug),
  );
  return { tag, posts };
}

export function getPostsByAuthorSlug(authorSlug: string): {
  author: BlogAuthor | undefined;
  posts: BlogPostEntry[];
} {
  const author = getBlogAuthorBySlug(authorSlug);
  if (!author) return { author: undefined, posts: [] };
  const posts = getAllBlogPosts().filter((p) =>
    p.authors.some((a) => a.key === author.key || a.slug === author.slug),
  );
  return { author, posts };
}

export function getBlogArchiveByYear(): {
  year: string;
  posts: BlogPostEntry[];
}[] {
  const groups = new Map<string, BlogPostEntry[]>();
  for (const post of getAllBlogPosts()) {
    const year = post.date.slice(0, 4);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(post);
  }
  return Array.from(groups.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, posts]) => ({ year, posts }));
}
