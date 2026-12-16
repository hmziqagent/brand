import { z } from "zod";
import { lineArtKinds, type LineArtKind } from "./motion/line-art.ts";

const isoPattern = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

function validIsoDate(value: string): boolean {
  if (!isoPattern.test(value)) return false;
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export const isoDateString = z
  .string()
  .refine(validIsoDate, "Expected an ISO date (YYYY-MM-DD, optionally with a time)");

export type IsoDateString = z.infer<typeof isoDateString>;

const urlOrRelative = (value: string): boolean =>
  /^(?:\/|https?:\/\/|\.\.?\/|data:image\/)/.test(value) || /\.[a-z0-9]+(?:[?#].*)?$/i.test(value);

export const coverString = z.string().refine(urlOrRelative, "Expected a URL or a relative path");

export type BlogSchemaOptions = {
  image?: z.ZodTypeAny;
};

export function createBlogSchema(options: BlogSchemaOptions = {}) {
  const cover = options.image ?? coverString;
  return z
    .strictObject({
      title: z.string().min(1),
      description: z.string().min(1),
      date: isoDateString,
      updated: isoDateString.optional(),
      category: z.string().min(1),
      tags: z.array(z.string()).default([]),
      cover: cover.optional(),
      cover_alt: z.string().optional(),
      cover_line_art: z.boolean().default(false),
      art: z.enum(lineArtKinds as [LineArtKind, ...LineArtKind[]]).optional(),
      author: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .superRefine((value, ctx) => {
      if (value.updated && new Date(value.updated).getTime() < new Date(value.date).getTime()) {
        ctx.addIssue({ code: "custom", path: ["updated"], message: "updated must be on or after date" });
      }
    });
}

export const blogSchema = createBlogSchema();

export type BlogFrontmatter = z.infer<typeof blogSchema>;

const nullableString = z.string().nullable().optional();

export function createDocsSchema() {
  return z
    .strictObject({
      title: z.string().min(1),
      lede: z.string().optional(),
      desc: z.string().optional(),
      group: nullableString,
      section: nullableString,
      order: z.number().int().min(0),
      updated: isoDateString.optional(),
      reviewed: isoDateString.optional(),
      edit: z.union([z.string(), z.boolean()]).optional(),
      applies: z.string().optional(),
      badge: z.string().optional(),
      translationKey: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .superRefine((value, ctx) => {
      if (value.group != null && value.section != null) {
        ctx.addIssue({ code: "custom", path: ["group"], message: "Provide group or section, not both" });
      }
    })
    .transform((value) => {
      const { desc, section, ...rest } = value;
      return {
        ...rest,
        lede: value.lede ?? desc,
        group: value.group ?? section ?? undefined,
      };
    });
}

export const docsSchema = createDocsSchema();

export type DocsFrontmatter = z.infer<typeof docsSchema>;
