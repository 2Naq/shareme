import React from 'react';
import type { Metadata } from 'next';
import { SectionDocPageView } from '@/components/docs/SectionDocPageView';
import { DOC_SECTIONS_META, otherSource } from '@/lib/source';

export default async function OtherDocPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  return <SectionDocPageView section="other" slug={slug} />;
}

export function generateStaticParams() {
  return [{ slug: [] }, ...otherSource.generateParams()];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = otherSource.getPage(slug);
  if (!page) {
    return {
      title: DOC_SECTIONS_META.other.label,
      description: DOC_SECTIONS_META.other.description,
    };
  }
  return {
    title: page.data.title,
    description: page.data.description,
  };
}
