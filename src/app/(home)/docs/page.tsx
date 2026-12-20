import React from "react";
import type { Metadata } from "next";
import { getDocsCatalogData } from "@/lib/docs-catalog";
import { DocsCatalogClient } from "@/components/docs/DocsCatalogClient";

export const metadata: Metadata = {
  title: "Trung Tâm Sổ Tay Kỹ Thuật Theo Hãng (PLC, Servo, Biến Tần)",
  description:
    "Danh mục sổ tay hướng dẫn sử dụng và tài liệu kỹ thuật tự động hóa phân loại theo thương hiệu WECON, Mitsubishi, OMRON, RKC.",
};

export default function DocsHubPage() {
  const catalog = getDocsCatalogData();
  return <DocsCatalogClient catalog={catalog} />;
}
