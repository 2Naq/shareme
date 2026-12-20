import React from "react";
import {
  getCategoriesForSection,
  SectionCategoryView,
} from "@/components/docs/SectionCategoryView";

export default async function InverterCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SectionCategoryView section="inverter" slug={slug} />;
}

export function generateStaticParams() {
  return getCategoriesForSection("inverter").map((c) => ({ slug: c.slug }));
}
