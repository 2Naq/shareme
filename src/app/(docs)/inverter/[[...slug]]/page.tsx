import React from 'react';
import type { Metadata } from 'next';
import { SectionDocPageView } from '@/components/docs/SectionDocPageView';
import { DOC_SECTIONS_META, inverterSource } from '@/lib/source';

export default async function InverterDocPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  return <SectionDocPageView section="inverter" slug={slug} />;
}

export function generateStaticParams() {
  return [{ slug: [] }, ...inverterSource.generateParams()];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = inverterSource.getPage(slug);
  if (!page) {
    return {
      title: DOC_SECTIONS_META.inverter.label,
      description: DOC_SECTIONS_META.inverter.description,
    };
  }
  return {
    title: page.data.title,
    description: page.data.description,
  };
}
