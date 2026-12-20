import { getAllBlogPosts } from "@/lib/blog";
import { FULL_SITE_URL } from "@/lib/base-path";
import { myData } from "@/constants/my-data";

export const revalidate = false;

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = getAllBlogPosts();
  const buildDate = new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const fullUrl = `${FULL_SITE_URL}${post.url}`;
      const pubDate = new Date(`${post.date}T00:00:00Z`).toUTCString();
      const categories = post.tags
        .map((t) => `<category>${escapeXml(t.label)}</category>`)
        .join("");
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(fullUrl)}</link>
      <guid isPermaLink="true">${escapeXml(fullUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.description)}</description>
      ${categories}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${myData.brand_name} — Blog Kỹ Thuật Tự Động Hóa`)}</title>
    <link>${FULL_SITE_URL}/blog</link>
    <description>${escapeXml("Bài viết chuyên sâu về PLC, Servo EtherCAT, Biến tần, RS-485 Modbus & Điều khiển PID.")}</description>
    <language>vi</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${FULL_SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml"/>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
