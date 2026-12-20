import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  LEGACY_HASH_TOOL_ALIASES,
  resolveToolBySlug,
  TOOLS_REGISTRY,
} from "@/lib/tools-registry";
import { ToolClientRenderer } from "@/app/tools/[slug]/ToolClientRenderer";

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = resolveToolBySlug(slug);
  if (!tool) notFound();

  return <ToolClientRenderer slug={tool.slug} />;
}

export function generateStaticParams() {
  const slugs = new Set<string>(TOOLS_REGISTRY.map((t) => t.slug));
  for (const alias of Object.keys(LEGACY_HASH_TOOL_ALIASES)) {
    slugs.add(alias);
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = resolveToolBySlug(slug);
  if (!tool) return { title: "Công cụ Kỹ thuật" };

  return {
    title: tool.label,
    description: tool.shortDesc,
    keywords: tool.keywords,
  };
}
