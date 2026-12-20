import React from "react";
import { SectionTagDetailView } from "@/components/docs/SectionTagsView";
import { getSectionTags } from "@/lib/source";

export default async function InverterTagDetailPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  return <SectionTagDetailView section="inverter" tagSlug={tag} />;
}

export function generateStaticParams() {
  return getSectionTags("inverter").map((t) => ({ tag: t.slug }));
}
