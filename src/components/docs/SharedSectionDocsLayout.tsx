import React from "react";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { BookOpen, Cpu, Gauge, Layers } from "lucide-react";
import { baseOptions } from "@/lib/layout.shared";
import { type DocSectionId, getSectionSource } from "@/lib/source";

export function SharedSectionDocsLayout({
  section,
  children,
}: {
  section: DocSectionId;
  children: React.ReactNode;
}) {
  const source = getSectionSource(section);

  return (
    <DocsLayout
      tree={source.getPageTree()}
      {...baseOptions()}
      tabs={[
        {
          title: "PLC & Motion",
          description: "WECON LX6V/LX5V, Mitsubishi FX, OMRON",
          url: "/plc",
          urls: new Set(
            getSectionSource("plc")
              .getPages()
              .map((p) => p.url)
              .concat(["/plc"]),
          ),
          icon: <Cpu className="size-4 text-blue-500" />,
        },
        {
          title: "Biến Tần (Inverter)",
          description: "WECON VM, Mitsubishi E700, OMRON 3G3",
          url: "/inverter",
          urls: new Set(
            getSectionSource("inverter")
              .getPages()
              .map((p) => p.url)
              .concat(["/inverter"]),
          ),
          icon: <Gauge className="size-4 text-emerald-500" />,
        },
        {
          title: "Servo & Thiết Bị Khác",
          description: "Servo VD3E EtherCAT, Đồng hồ nhiệt RKC/E5CC",
          url: "/other",
          urls: new Set(
            getSectionSource("other")
              .getPages()
              .map((p) => p.url)
              .concat(["/other"]),
          ),
          icon: <Layers className="size-4 text-amber-500" />,
        },
        // {
        //   title: 'Tất Cả Sổ Tay Hãng',
        //   description: 'Danh mục Manual gom theo Thương hiệu',
        //   url: '/docs',
        //   icon: <BookOpen className="size-4 text-purple-500" />,
        // },
      ]}
    >
      {children}
    </DocsLayout>
  );
}
