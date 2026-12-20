import React from "react";
import {
  getCategoriesForSection,
  SectionCategoryView,
} from "@/components/docs/SectionCategoryView";

export default async function PlcCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SectionCategoryView section="plc" slug={slug} />;
}

export function generateStaticParams() {
  return getCategoriesForSection("plc").map((c) => ({ slug: c.slug }));
}
