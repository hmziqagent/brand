import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { createBlogSchema, createDocsSchema, type BlogSchemaOptions } from "@hmziqrs/brand-core/content-schemas";

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/blog",
    generateId: ({ entry }) => entry.replace(/\.md$/i, ""),
  }),
  schema: ({ image }) => createBlogSchema({ image: image() as unknown as BlogSchemaOptions["image"] }),
});

const docs = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/docs",
    generateId: ({ entry }) => entry.replace(/\.md$/i, ""),
  }),
  schema: createDocsSchema(),
});

export const collections = { blog, docs };
