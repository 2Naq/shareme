import React from 'react';
import type { Metadata } from 'next';
import { SectionDocPageView } from '@/components/docs/SectionDocPageView';
import { DOC_SECTIONS_META, plcSource } from '@/lib/source';

export default async function PlcDocPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  return <SectionDocPageView section="plc" slug={slug} />;
}

export function generateStaticParams() {
  return [{ slug: [] }, ...plcSource.generateParams()];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = plcSource.getPage(slug);
  if (!page) {
    return {
      title: DOC_SECTIONS_META.plc.label,
      description: DOC_SECTIONS_META.plc.description,
    };
  }
  return {
    title: page.data.title,
    description: page.data.description,
  };
}
