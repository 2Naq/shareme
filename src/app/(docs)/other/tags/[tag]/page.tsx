import React from 'react';
import { SectionTagDetailView } from '@/components/docs/SectionTagsView';
import { getSectionTags } from '@/lib/source';

export default async function OtherTagDetailPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  return <SectionTagDetailView section="other" tagSlug={tag} />;
}

export function generateStaticParams() {
  return getSectionTags('other').map((t) => ({ tag: t.slug }));
}
