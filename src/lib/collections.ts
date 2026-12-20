import { defineCollections, defineDocs } from "fumadocs-mdx/macro";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { z } from "zod";

const extendedDocSchema = pageSchema.extend({
  sidebar_label: z.string().optional(),
  sidebar_position: z.number().optional(),
  tags: z.array(z.string()).optional(),
  brand: z.string().optional(),
  manual_root: z.boolean().optional(),
  source_path: z.string().optional(),
});

export const plcDocs = defineDocs({
  dir: "content/plc",
  docs: {
    schema: extendedDocSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

export const inverterDocs = defineDocs({
  dir: "content/inverter",
  docs: {
    schema: extendedDocSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

export const otherDocs = defineDocs({
  dir: "content/other",
  docs: {
    schema: extendedDocSchema,
  },
  meta: {
    schema: metaSchema,
  },
});

export const blogPosts = defineCollections({
  type: "doc",
  dir: "content/blog",
  schema: pageSchema.extend({
    date: z.string().or(z.date()),
    slug: z.string(),
    authors: z.array(z.string()).default(["an"]),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    keywords: z.array(z.string()).optional(),
    source_path: z.string().optional(),
  }),
});
