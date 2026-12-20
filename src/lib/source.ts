import { loader, type LoaderPlugin } from "fumadocs-core/source";
import { inverterDocs, otherDocs, plcDocs } from "@/lib/collections";
import { slugifyTag } from "@/lib/slugify-tag";

/**
 * Loader plugin that uses frontmatter `sidebar_label` (if defined)
 * as the concise Sidebar item label while keeping the full page `title` for `<h1>` and SEO.
 */
function sidebarLabelPlugin(): LoaderPlugin {
  return {
    name: "shareme-sidebar-label",
    transformPageTree: {
      file(node, filePath) {
        if (!filePath) return node;
        const file = this.storage.read(filePath);
        if (file && file.format === "page") {
          const data = file.data as Record<string, any>;
          if (data?.sidebar_label && typeof data.sidebar_label === "string") {
            node.name = data.sidebar_label;
          }
        }
        return node;
      },
    },
  };
}

export const plcSource = loader({
  baseUrl: "/plc",
  source: plcDocs.toFumadocsSource(),
  plugins: [sidebarLabelPlugin()],
});

export const inverterSource = loader({
  baseUrl: "/inverter",
  source: inverterDocs.toFumadocsSource(),
  plugins: [sidebarLabelPlugin()],
});

export const otherSource = loader({
  baseUrl: "/other",
  source: otherDocs.toFumadocsSource(),
  plugins: [sidebarLabelPlugin()],
});

export type DocSectionId = "plc" | "inverter" | "other";

export const DOC_SECTIONS_META: Record<
  DocSectionId,
  {
    id: DocSectionId;
    label: string;
    shortLabel: string;
    description: string;
    baseUrl: string;
    defaultIntroUrl: string;
  }
> = {
  plc: {
    id: "plc",
    label: "PLC & Điều Khiển Chuyển Động",
    shortLabel: "PLC",
    description:
      "Tập lệnh Ladder/ST, PLCopen Motion Control & Truyền thông công nghiệp",
    baseUrl: "/plc",
    defaultIntroUrl: "/plc/intro",
  },
  inverter: {
    id: "inverter",
    label: "Biến Tần (Inverter / AC Drive)",
    shortLabel: "Inverter",
    description:
      "Sơ đồ đấu nối, hàm chức năng, RS-485 Modbus & bảng mã lỗi biến tần",
    baseUrl: "/inverter",
    defaultIntroUrl: "/inverter/intro",
  },
  other: {
    id: "other",
    label: "Servo & Thiết Bị Đo Lường",
    shortLabel: "Servo & Khác",
    description:
      "Hệ truyền động Servo EtherCAT CiA 402, Đồng hồ nhiệt độ PID & Cảm biến",
    baseUrl: "/other",
    defaultIntroUrl: "/other/intro",
  },
};

export function getSectionSource(section: DocSectionId) {
  if (section === "plc") return plcSource;
  if (section === "inverter") return inverterSource;
  return otherSource;
}

export function getAllDocsPages() {
  return [
    ...plcSource.getPages().map((p) => ({ section: "plc" as const, page: p })),
    ...inverterSource
      .getPages()
      .map((p) => ({ section: "inverter" as const, page: p })),
    ...otherSource
      .getPages()
      .map((p) => ({ section: "other" as const, page: p })),
  ];
}

export interface SectionTagGroup {
  slug: string;
  label: string;
  count: number;
  pages: {
    title: string;
    description: string;
    url: string;
  }[];
}

export function getSectionTags(section: DocSectionId): SectionTagGroup[] {
  const src = getSectionSource(section);
  const map = new Map<string, SectionTagGroup>();

  for (const page of src.getPages()) {
    const tags = ((page.data as any).tags as string[] | undefined) || [];
    for (const rawTag of tags) {
      const slug = slugifyTag(rawTag);
      if (!map.has(slug)) {
        map.set(slug, {
          slug,
          label: rawTag,
          count: 0,
          pages: [],
        });
      }
      const group = map.get(slug)!;
      group.count++;
      group.pages.push({
        title: page.data.title,
        description: page.data.description || "",
        url: page.url,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.slug.localeCompare(b.slug));
}
