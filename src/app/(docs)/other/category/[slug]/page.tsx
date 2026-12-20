import React from "react";
import {
  getCategoriesForSection,
  SectionCategoryView,
} from "@/components/docs/SectionCategoryView";

export default async function OtherCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SectionCategoryView section="other" slug={slug} />;
}

export function generateStaticParams() {
  return getCategoriesForSection("other").map((c) => ({ slug: c.slug }));
}
