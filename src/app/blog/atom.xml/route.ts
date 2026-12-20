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
  const updatedIso = posts[0]
    ? new Date(`${posts[0].date}T00:00:00Z`).toISOString()
    : new Date().toISOString();

  const entriesXml = posts
    .map((post) => {
      const fullUrl = `${FULL_SITE_URL}${post.url}`;
      const iso = new Date(`${post.date}T00:00:00Z`).toISOString();
      const authorXml = post.authors
        .map((a) => `<author><name>${escapeXml(a.name)}</name></author>`)
        .join("");
      return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <id>${escapeXml(fullUrl)}</id>
    <link href="${escapeXml(fullUrl)}"/>
    <updated>${iso}</updated>
    <summary>${escapeXml(post.description)}</summary>
    ${authorXml}
  </entry>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${FULL_SITE_URL}/blog</id>
  <title>${escapeXml(`${myData.brand_name} — Blog Kỹ Thuật Tự Động Hóa`)}</title>
  <updated>${updatedIso}</updated>
  <link rel="alternate" href="${FULL_SITE_URL}/blog"/>
  <link rel="self" href="${FULL_SITE_URL}/blog/atom.xml"/>
  <subtitle>${escapeXml("Bài viết chuyên sâu về PLC, Servo EtherCAT, Biến tần, RS-485 Modbus & Điều khiển PID.")}</subtitle>
${entriesXml}
</feed>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/atom+xml; charset=utf-8",
    },
  });
}
