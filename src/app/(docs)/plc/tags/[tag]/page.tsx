import React from "react";
import { SectionTagDetailView } from "@/components/docs/SectionTagsView";
import { getSectionTags } from "@/lib/source";

export default async function PlcTagDetailPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  return <SectionTagDetailView section="plc" tagSlug={tag} />;
}

export function generateStaticParams() {
  return getSectionTags("plc").map((t) => ({ tag: t.slug }));
}
